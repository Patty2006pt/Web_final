import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import Stripe from 'stripe';
import db from './database/db.js';
import { rowToGame, seedGamesIfEmpty } from './database/gamesRepo.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(envPath);
}

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const CLIENT_URL =
  process.env.CLIENT_URL || process.env.RENDER_EXTERNAL_URL || 'http://localhost:5173';
const distPath = path.join(__dirname, 'dist');

function getStripeClient() {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secretKey || secretKey.includes('replace_with_your')) {
    return null;
  }
  return new Stripe(secretKey);
}

function calcFinalPriceTHB(gameRow) {
  if (gameRow.is_free || gameRow.price_thb === 0) return 0;
  if (!gameRow.discount_percent) return gameRow.price_thb;
  return Math.round(gameRow.price_thb * (1 - gameRow.discount_percent / 100));
}

app.use(express.json({ limit: '5mb' }));

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derivedKey}`;
}

function verifyPassword(password, storedPassword) {
  if (!storedPassword) return { valid: false, needsUpgrade: false };

  if (storedPassword.startsWith('scrypt:')) {
    const parts = storedPassword.split(':');
    if (parts.length !== 3) return { valid: false, needsUpgrade: false };
    const [, salt, keyHex] = parts;
    const derived = crypto.scryptSync(password, salt, 64);
    const storedBuf = Buffer.from(keyHex, 'hex');
    if (derived.length !== storedBuf.length) {
      return { valid: false, needsUpgrade: false };
    }
    return {
      valid: crypto.timingSafeEqual(derived, storedBuf),
      needsUpgrade: false,
    };
  }

  // Legacy plain-text password support (upgrades to scrypt on successful login)
  const valid = password === storedPassword;
  return { valid, needsUpgrade: valid };
}

function ensureDemoUser() {
  const existing = db
    .prepare('SELECT id FROM users WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?)')
    .get('Player_TH', 'player@comsue.gg');

  if (!existing) {
    db.prepare('INSERT INTO users (username, email, password) VALUES (?, ?, ?)').run(
      'Player_TH',
      'player@comsue.gg',
      hashPassword('password123')
    );
  }
}

ensureDemoUser();
seedGamesIfEmpty();

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/games', (_req, res) => {
  const rows = db.prepare('SELECT * FROM games ORDER BY sort_order ASC, title ASC').all();
  res.json({ ok: true, games: rows.map(rowToGame) });
});

app.get('/api/games/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM games WHERE id = ?').get(req.params.id);
  if (!row) {
    return res.status(404).json({ ok: false, error: 'ไม่พบเกมที่ต้องการ' });
  }
  return res.json({ ok: true, game: rowToGame(row) });
});

app.get('/api/users', (_req, res) => {
  const users = db.prepare('SELECT id, username, email FROM users ORDER BY id ASC').all();
  res.json(users);
});

app.get('/api/users/:id', (req, res) => {
  const user = db
    .prepare('SELECT id, username, email, avatar FROM users WHERE id = ?')
    .get(req.params.id);

  if (!user) {
    return res.status(404).json({ ok: false, error: 'ไม่พบผู้ใช้งานนี้' });
  }
  return res.json({
    ok: true,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      avatar: user.avatar || '',
    },
  });
});

app.post('/api/register', (req, res) => {
  const {
    username = '',
    email = '',
    password = '',
    confirmPassword = '',
    acceptedTerms = false,
  } = req.body || {};

  const cleanUsername = String(username).trim();
  const cleanEmail = String(email).trim().toLowerCase();
  const rawPassword = String(password);
  const rawConfirm = String(confirmPassword);

  if (cleanUsername.length < 3) {
    return res.status(400).json({ ok: false, error: 'ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร' });
  }
  if (!/^[a-zA-Z0-9_.-]+$/.test(cleanUsername)) {
    return res
      .status(400)
      .json({ ok: false, error: 'ชื่อผู้ใช้ใช้ได้เฉพาะตัวอักษรอังกฤษ ตัวเลข และ _ . -' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ ok: false, error: 'รูปแบบอีเมลไม่ถูกต้อง' });
  }
  if (rawPassword.length < 6) {
    return res.status(400).json({ ok: false, error: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' });
  }
  if (rawPassword !== rawConfirm) {
    return res.status(400).json({ ok: false, error: 'รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน' });
  }
  if (!acceptedTerms) {
    return res
      .status(400)
      .json({ ok: false, error: 'กรุณายอมรับข้อตกลงการใช้งานก่อนสมัครสมาชิก' });
  }

  const dupUser = db
    .prepare('SELECT id FROM users WHERE LOWER(username) = LOWER(?)')
    .get(cleanUsername);
  if (dupUser) {
    return res
      .status(409)
      .json({ ok: false, error: 'ชื่อผู้ใช้นี้ถูกใช้งานแล้ว กรุณาใช้ชื่ออื่น' });
  }

  const dupEmail = db
    .prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?)')
    .get(cleanEmail);
  if (dupEmail) {
    return res.status(409).json({ ok: false, error: 'อีเมลนี้ถูกลงทะเบียนไว้แล้ว' });
  }

  try {
    const hashed = hashPassword(rawPassword);
    const result = db
      .prepare('INSERT INTO users (username, email, password) VALUES (?, ?, ?)')
      .run(cleanUsername, cleanEmail, hashed);

    const user = {
      id: Number(result.lastInsertRowid),
      username: cleanUsername,
      email: cleanEmail,
      avatar: '',
    };

    return res.status(201).json({ ok: true, user });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ ok: false, error: 'ไม่สามารถสมัครสมาชิกได้ในขณะนี้' });
  }
});

app.post('/api/login', (req, res) => {
  const { identifier = '', password = '' } = req.body || {};
  const cleanId = String(identifier).trim();
  const rawPassword = String(password);

  if (!cleanId) {
    return res.status(400).json({ ok: false, error: 'กรุณากรอกชื่อผู้ใช้หรืออีเมล' });
  }
  if (!rawPassword) {
    return res.status(400).json({ ok: false, error: 'กรุณากรอกรหัสผ่าน' });
  }

  const found = db
    .prepare(
      'SELECT id, username, email, password, avatar FROM users WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?)'
    )
    .get(cleanId, cleanId);

  if (!found) {
    return res.status(401).json({ ok: false, error: 'ไม่พบบัญชีผู้ใช้หรืออีเมลนี้ในระบบ' });
  }

  const check = verifyPassword(rawPassword, found.password);
  if (!check.valid) {
    return res.status(401).json({ ok: false, error: 'รหัสผ่านไม่ถูกต้อง' });
  }

  if (check.needsUpgrade) {
    db.prepare('UPDATE users SET password = ? WHERE id = ?').run(
      hashPassword(rawPassword),
      found.id
    );
  }

  return res.json({
    ok: true,
    user: {
      id: found.id,
      username: found.username,
      email: found.email,
      avatar: found.avatar || '',
    },
  });
});

function maskEmail(email) {
  const [name, domain] = String(email).split('@');
  if (!domain) return email;
  const visible = name.slice(0, Math.min(2, name.length));
  return `${visible}${'*'.repeat(Math.max(2, name.length - visible.length))}@${domain}`;
}

app.post('/api/forgot-password', (req, res) => {
  const { identifier = '' } = req.body || {};
  const cleanId = String(identifier).trim();

  if (!cleanId) {
    return res.status(400).json({ ok: false, error: 'กรุณากรอกชื่อผู้ใช้หรืออีเมลที่ลงทะเบียนไว้' });
  }

  const found = db
    .prepare(
      'SELECT id, username, email FROM users WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?)'
    )
    .get(cleanId, cleanId);

  if (!found) {
    return res.status(404).json({ ok: false, error: 'ไม่พบบัญชีผู้ใช้หรืออีเมลนี้ในระบบ' });
  }

  const code = String(crypto.randomInt(100000, 1000000));
  const expiresAt = Date.now() + 10 * 60 * 1000;

  const createResetCode = db.transaction(() => {
    db.prepare('UPDATE password_resets SET used = 1 WHERE user_id = ? AND used = 0').run(found.id);
    db.prepare(
      'INSERT INTO password_resets (user_id, code, expires_at, used) VALUES (?, ?, ?, 0)'
    ).run(found.id, code, expiresAt);
  });

  createResetCode();
  console.log(`[Password Reset] user=${found.username} code=${code} (valid 10m)`);

  return res.json({
    ok: true,
    username: found.username,
    maskedEmail: maskEmail(found.email),
    demoCode: code,
    expiresInMinutes: 10,
  });
});

app.post('/api/reset-password', (req, res) => {
  const {
    identifier = '',
    code = '',
    newPassword = '',
    confirmPassword = '',
  } = req.body || {};

  const cleanId = String(identifier).trim();
  const cleanCode = String(code).trim();
  const rawNewPassword = String(newPassword);
  const rawConfirm = String(confirmPassword);

  if (!cleanId) {
    return res.status(400).json({ ok: false, error: 'กรุณาระบุชื่อผู้ใช้หรืออีเมล' });
  }
  if (!/^\d{6}$/.test(cleanCode)) {
    return res.status(400).json({ ok: false, error: 'กรุณากรอกรหัสยืนยันตัวเลข 6 หลัก' });
  }
  if (rawNewPassword.length < 6) {
    return res.status(400).json({ ok: false, error: 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร' });
  }
  if (rawNewPassword !== rawConfirm) {
    return res.status(400).json({ ok: false, error: 'รหัสผ่านใหม่และยืนยันรหัสผ่านไม่ตรงกัน' });
  }

  const found = db
    .prepare(
      'SELECT id, username FROM users WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?)'
    )
    .get(cleanId, cleanId);

  if (!found) {
    return res.status(404).json({ ok: false, error: 'ไม่พบบัญชีผู้ใช้นี้ในระบบ' });
  }

  const resetRecord = db
    .prepare(
      'SELECT id, expires_at FROM password_resets WHERE user_id = ? AND code = ? AND used = 0 ORDER BY id DESC LIMIT 1'
    )
    .get(found.id, cleanCode);

  if (!resetRecord) {
    return res.status(400).json({ ok: false, error: 'รหัสยืนยันไม่ถูกต้องหรือถูกใช้งานไปแล้ว' });
  }

  if (resetRecord.expires_at < Date.now()) {
    db.prepare('UPDATE password_resets SET used = 1 WHERE id = ?').run(resetRecord.id);
    return res.status(400).json({ ok: false, error: 'รหัสยืนยันหมดอายุแล้ว กรุณาขอรหัสใหม่' });
  }

  const applyReset = db.transaction(() => {
    db.prepare('UPDATE users SET password = ? WHERE id = ?').run(
      hashPassword(rawNewPassword),
      found.id
    );
    db.prepare('UPDATE password_resets SET used = 1 WHERE user_id = ? AND used = 0').run(found.id);
  });

  applyReset();

  return res.json({
    ok: true,
    message: 'เปลี่ยนรหัสผ่านเรียบร้อยแล้ว กรุณาเข้าสู่ระบบด้วยรหัสผ่านใหม่',
  });
});

app.get('/api/library/:userId', (req, res) => {
  const userId = req.params.userId;
  const rows = db
    .prepare(
      `SELECT g.*, ul.purchased_at
       FROM user_library ul
       JOIN games g ON g.id = ul.game_id
       WHERE ul.user_id = ?
       ORDER BY ul.purchased_at DESC`
    )
    .all(userId);

  const orders = db
    .prepare(
      `SELECT o.id, o.total_thb, o.status, o.payment_method, o.created_at,
              COUNT(oi.id) AS item_count
       FROM orders o
       LEFT JOIN order_items oi ON oi.order_id = o.id
       WHERE o.user_id = ? AND o.status = 'paid'
       GROUP BY o.id
       ORDER BY o.id DESC`
    )
    .all(userId);

  return res.json({
    ok: true,
    ownedGameIds: rows.map((r) => r.id),
    libraryGames: rows.map((r) => ({
      ...rowToGame(r),
      purchasedAt: r.purchased_at,
    })),
    orders: orders.map((o) => ({
      id: o.id,
      totalTHB: o.total_thb,
      status: o.status,
      paymentMethod:
        o.payment_method === 'free'
          ? 'รับเกมฟรี'
          : o.payment_method === 'promptpay'
            ? 'PromptPay QR (Stripe)'
            : 'บัตรเครดิต / เดบิต (Stripe)',
      createdAt: o.created_at,
      itemCount: o.item_count,
    })),
  });
});

app.post('/api/checkout/create-session', async (req, res) => {
  const { userId, gameIds } = req.body || {};
  const numericUserId = Number(userId);

  if (!numericUserId || !Array.isArray(gameIds) || gameIds.length === 0) {
    return res.status(400).json({ ok: false, error: 'กรุณาเลือกเกมในตะกร้าก่อนชำระเงิน' });
  }

  const user = db
    .prepare('SELECT id, username, email FROM users WHERE id = ?')
    .get(numericUserId);
  if (!user) {
    return res.status(404).json({ ok: false, error: 'ไม่พบบัญชีผู้ใช้งาน กรุณาเข้าสู่ระบบใหม่' });
  }

  const uniqueIds = [...new Set(gameIds.map((id) => String(id)))];
  const placeholders = uniqueIds.map(() => '?').join(',');
  const gameRows = db
    .prepare(`SELECT * FROM games WHERE id IN (${placeholders})`)
    .all(...uniqueIds);

  if (gameRows.length === 0) {
    return res.status(400).json({ ok: false, error: 'ไม่พบข้อมูลเกมในระบบ' });
  }

  const ownedSet = new Set(
    db
      .prepare('SELECT game_id FROM user_library WHERE user_id = ?')
      .all(user.id)
      .map((r) => r.game_id)
  );

  const itemsToBuy = gameRows.filter((g) => !ownedSet.has(g.id));
  if (itemsToBuy.length === 0) {
    return res.status(400).json({ ok: false, error: 'เกมทั้งหมดในตะกร้าอยู่ในคลังเกมของคุณแล้ว' });
  }

  const pricedItems = itemsToBuy.map((g) => ({
    game: g,
    finalPriceTHB: calcFinalPriceTHB(g),
  }));
  const totalTHB = pricedItems.reduce((sum, item) => sum + item.finalPriceTHB, 0);
  const nowIso = new Date().toISOString();

  // Free games only: grant directly into SQLite without Stripe
  if (totalTHB === 0) {
    const claimFree = db.transaction(() => {
      const orderRes = db
        .prepare(
          'INSERT INTO orders (user_id, total_thb, status, payment_method, created_at) VALUES (?, 0, ?, ?, ?)'
        )
        .run(user.id, 'paid', 'free', nowIso);
      const orderId = Number(orderRes.lastInsertRowid);

      const insertItem = db.prepare(
        'INSERT INTO order_items (order_id, game_id, price_paid_thb) VALUES (?, ?, 0)'
      );
      const insertLib = db.prepare(
        'INSERT OR IGNORE INTO user_library (user_id, game_id, purchased_at) VALUES (?, ?, ?)'
      );

      for (const { game } of pricedItems) {
        insertItem.run(orderId, game.id);
        insertLib.run(user.id, game.id, nowIso);
      }
      return orderId;
    });

    const orderId = claimFree();
    const updatedOwned = db
      .prepare('SELECT game_id FROM user_library WHERE user_id = ?')
      .all(user.id)
      .map((r) => r.game_id);

    return res.json({
      ok: true,
      freeClaimed: true,
      orderId,
      addedGameIds: pricedItems.map((i) => i.game.id),
      ownedGameIds: updatedOwned,
      receipt: {
        orderId,
        totalTHB: 0,
        paymentMethod: 'รับเกมฟรี',
        paidAt: nowIso,
        customerEmail: user.email,
        items: pricedItems.map(({ game }) => ({
          id: game.id,
          title: game.title,
          coverImage: game.cover_image,
          pricePaidTHB: 0,
        })),
      },
    });
  }

  const stripe = getStripeClient();
  if (!stripe) {
    return res.status(503).json({
      ok: false,
      error: 'ยังไม่ได้ตั้งค่า STRIPE_SECRET_KEY ในไฟล์ web_final/.env (กรุณาใส่ sk_test_... แล้วรีสตาร์ตเซิร์ฟเวอร์)',
    });
  }

  try {
    const lineItems = pricedItems.map(({ game, finalPriceTHB }) => ({
      quantity: 1,
      price_data: {
        currency: 'thb',
        unit_amount: finalPriceTHB * 100,
        product_data: {
          name: game.title,
          description: game.tagline,
        },
      },
    }));

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: user.email,
      line_items: lineItems,
      success_url: `${CLIENT_URL}/?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${CLIENT_URL}/?checkout=cancelled`,
      metadata: {
        userId: String(user.id),
        gameIds: JSON.stringify(pricedItems.map((i) => i.game.id)),
      },
    });

    const savePendingOrder = db.transaction(() => {
      const orderRes = db
        .prepare(
          'INSERT INTO orders (user_id, stripe_session_id, total_thb, status, payment_method, created_at) VALUES (?, ?, ?, ?, ?, ?)'
        )
        .run(user.id, session.id, totalTHB, 'pending', 'stripe_checkout', nowIso);
      const orderId = Number(orderRes.lastInsertRowid);

      const insertItem = db.prepare(
        'INSERT INTO order_items (order_id, game_id, price_paid_thb) VALUES (?, ?, ?)'
      );
      for (const { game, finalPriceTHB } of pricedItems) {
        insertItem.run(orderId, game.id, finalPriceTHB);
      }
      return orderId;
    });

    savePendingOrder();

    return res.json({
      ok: true,
      url: session.url,
      sessionId: session.id,
    });
  } catch (err) {
    console.error('Stripe checkout create-session error:', err);
    return res.status(500).json({
      ok: false,
      error: err?.message || 'ไม่สามารถสร้างหน้าชำระเงิน Stripe ได้',
    });
  }
});

app.post('/api/checkout/verify-session', async (req, res) => {
  const { sessionId } = req.body || {};
  if (!sessionId) {
    return res.status(400).json({ ok: false, error: 'ไม่พบรหัสเซสชันการชำระเงิน' });
  }

  const stripe = getStripeClient();
  if (!stripe) {
    return res.status(503).json({
      ok: false,
      error: 'ยังไม่ได้ตั้งค่า STRIPE_SECRET_KEY ในไฟล์ web_final/.env',
    });
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(String(sessionId));
    if (session.payment_status !== 'paid') {
      return res.status(400).json({
        ok: false,
        error: 'การชำระเงินยังไม่เสร็จสมบูรณ์',
      });
    }

    const order = db
      .prepare('SELECT id, user_id, total_thb, status, created_at FROM orders WHERE stripe_session_id = ?')
      .get(session.id);

    if (!order) {
      return res.status(404).json({ ok: false, error: 'ไม่พบคำสั่งซื้อในฐานข้อมูล' });
    }

    const orderItems = db
      .prepare(
        `SELECT oi.game_id, oi.price_paid_thb, g.title, g.cover_image
         FROM order_items oi
         JOIN games g ON g.id = oi.game_id
         WHERE oi.order_id = ?`
      )
      .all(order.id);
    const nowIso = new Date().toISOString();
    const rawMethod = session.payment_method_types?.[0] || 'card';
    const paymentMethodLabel =
      rawMethod === 'promptpay' ? 'PromptPay QR (Stripe)' : 'บัตรเครดิต / เดบิต (Stripe)';

    const finalizeOrder = db.transaction(() => {
      db.prepare('UPDATE orders SET status = ?, payment_method = ? WHERE id = ?').run(
        'paid',
        rawMethod,
        order.id
      );

      const insertLib = db.prepare(
        'INSERT OR IGNORE INTO user_library (user_id, game_id, purchased_at) VALUES (?, ?, ?)'
      );
      for (const item of orderItems) {
        insertLib.run(order.user_id, item.game_id, nowIso);
      }
    });

    finalizeOrder();

    const ownedGameIds = db
      .prepare('SELECT game_id FROM user_library WHERE user_id = ?')
      .all(order.user_id)
      .map((r) => r.game_id);

    const userRow = db.prepare('SELECT email FROM users WHERE id = ?').get(order.user_id);

    return res.json({
      ok: true,
      orderId: order.id,
      totalTHB: order.total_thb,
      addedGameIds: orderItems.map((i) => i.game_id),
      ownedGameIds,
      receipt: {
        orderId: order.id,
        totalTHB: order.total_thb,
        paymentMethod: paymentMethodLabel,
        paidAt: nowIso,
        customerEmail: session.customer_details?.email || userRow?.email || '',
        items: orderItems.map((i) => ({
          id: i.game_id,
          title: i.title,
          coverImage: i.cover_image,
          pricePaidTHB: i.price_paid_thb,
        })),
      },
    });
  } catch (err) {
    console.error('Stripe verify-session error:', err);
    return res.status(500).json({
      ok: false,
      error: err?.message || 'ไม่สามารถตรวจสอบผลการชำระเงินกับ Stripe ได้',
    });
  }
});

app.put("/api/profile/:id", (req, res) => {
  const userId = req.params.id
  const {username, email} = req.body
  db.prepare(`
    UPDATE users
    SET username = ?, email = ?
    WHERE id = ?
    `).run(username, email, userId);
    res.json({
      message: "อัปเดตโปรไฟล์ผู้ใช้แล้ว"
    })
})

app.put("/api/profile/:id/username", (req, res) => {
  const userId = Number(req.params.id)
  const{newUsername = '', currentPassword = ''} = req.body || {}
  console.log("BACKEND RECEIVED:", {
  userId,
  newUsername,
  passwordReceived: Boolean(currentPassword),
}); 
  const cleanUsername = String(newUsername).trim()
  const rawPassword = String(currentPassword)
  if(!Number.isInteger(userId) || userId <= 0){
    return res.status(400).json({
      ok: false,
      error: "User ID ไม่ถูกต้อง"
    })
  }
  if(cleanUsername.length < 3){
    return res.status(400).json({
      ok: false,
      error: "ชื่อต้องมีความนาวมากกว่า 3 ตัวขึ้นไป"
    })
  }
  if (!/^[a-zA-Z0-9_.-]+$/.test(cleanUsername)){
    return res.status(400).json({
      ok: false,
      error: "ชื่อผู้ใช้ใช้ได้เฉพาะตัวอักษรอังกฤษ ตัวเลข และ _ . -"
    })
  }
  if(!rawPassword){
    return res.status(400).json({
      ok: false,
      error: "กรุณากรอกรหัสผ่านปัจจุบัน"
    })
  }
  try{
    const found = db.prepare("SELECT id, username, email, password, avatar FROM users WHERE id = ?")
    .get(userId)
    if(!found){
      return res.status(404).json({
        ok: false,
        error: "ไม่พบบัญชีผู้ใช้"
      })
    }
    const dupUser = db.prepare("SELECT id FROM users WHERE LOWER(username) = LOWER(?) AND id != ?")
    .get(cleanUsername, userId)
    if(dupUser){
      return res.status(409).json({
        ok: false,
        error: "ชื่อผู้ใช้นี้ถูกใช้งานแล้ว"
      })
    }
    const check = verifyPassword(rawPassword, found.password)
    if(!check.valid){
      return res.status(401).json({
        ok: false,
        error: "รหัสผ่านไม่ถูกต้อง"
      })
    }
    db.prepare("UPDATE users SET username = ? WHERE id = ?")
    .run(cleanUsername, userId)
    return res.json({
      ok: true,
      user: {
        id: found.id,
        username: cleanUsername,
        email: found.email,
        avatar: found.avatar || ''
      }
    })
  } catch(err){
    console.error("Update username error:", err)
    return res.status(500).json({
      ok: false,
      error: "ไม่สามารถเปลี่ยน Username ได้ในขณะนี้"
    })
  }
})

app.put("/api/profile/:id/email", (req, res) => {
  const userId = Number(req.params.id)
  const{newEmail = '', currentPassword = ''} = req.body || {}
  const cleanEmail = String(newEmail).trim()
  const rawPassword = String(currentPassword)
  if(!Number.isInteger(userId) || userId <= 0){
    return res.status(400).json({
      ok: false,
      error: "User ID ไม่ถูกต้อง"
    })
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({
      ok: false,
      error: "รูปแบบ email ไม่ถูกต้อง"
    })
  }
  if(!rawPassword){
    return res.status(400).json({
      ok: false,
      error: "กรุณากรอกรหัสผ่านปัจจุบัน"
    })
  }
  try{
    const found = db.prepare("SELECT id, username, email, password, avatar FROM users WHERE id = ?")
    .get(userId)
    if(!found){
      return res.status(404).json({
        ok: false,
        error: "ไม่พบบัญชีผู้ใช้"
      })
    }
    const dupEmail = db.prepare("SELECT id FROM users WHERE LOWER(email) = LOWER(?) AND id != ?")
    .get(cleanEmail, userId)
    if(dupEmail){
      return res.status(409).json({
        ok: false,
        error: "มี Email นี้อยู่แล้ว"
      })
    }
    const check = verifyPassword(rawPassword, found.password)
    if(!check.valid){
      return res.status(401).json({
        ok: false,
        error: "รหัสผ่านไม่ถูกต้อง"
      })
    }
    db.prepare("UPDATE users SET email = ? WHERE id = ?")
    .run(cleanEmail, userId)
    return res.json({
      ok: true,
      user: {
        id: found.id,
        username: found.username,
        email: cleanEmail,
        avatar: found.avatar || ''
      }
    })
  } catch(err){
    console.error("Update email error:", err)
    return res.status(500).json({
      ok: false,
      error: "ไม่สามารถเปลี่ยน Email ได้ในขณะนี้"
    })
  }
})

app.put("/api/profile/:id/password", (req, res) => {
  const userId = Number(req.params.id)
  const{currentPassword = '', newPassword = ''} = req.body || {}
  const rawCurrentPassword = String(currentPassword)
  const rawNewPassword = String(newPassword)
  if(!Number.isInteger(userId) || userId <= 0){
    return res.status(400).json({
      ok: false,
      error: "User ID ไม่ถูกต้อง"
    })
  }
  if (rawNewPassword.length < 6) {
    return res.status(400).json({
      ok: false,
      error: "รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัว"
    })
  }
  if(!rawCurrentPassword){
    return res.status(400).json({
      ok: false,
      error: "กรุณากรอกรหัสผ่านปัจจุบัน"
    })
  }
  try{
    const found = db.prepare("SELECT id, username, email, password, avatar FROM users WHERE id = ?")
    .get(userId)
    if(!found){
      return res.status(404).json({
        ok: false,
        error: "ไม่พบบัญชีผู้ใช้"
      })
    }
  
    const check = verifyPassword(rawCurrentPassword, found.password)
    if(!check.valid){
      return res.status(401).json({
        ok: false,
        error: "รหัสผ่านปัจจุบันไม่ถูกต้อง"
      })
    }
    const hashedPassword = hashPassword(rawNewPassword)
    db.prepare("UPDATE users SET password = ? WHERE id = ?")
    .run(hashedPassword, userId)
    return res.json({
      ok: true,
      user: {
        id: found.id,
        username: found.username,
        email: found.email,
        avatar: found.avatar || ''
      }
    })
  } catch(err){
    console.error("Update password error:", err)
    return res.status(500).json({
      ok: false,
      error: "ไม่สามารถเปลี่ยน password ได้ในขณะนี้"
    })
  }
})

app.put("/api/profile/:id/avatar", (req, res) => {
  const userId = Number(req.params.id);
  const { avatar = '' } = req.body || {};

  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json({ ok: false, error: 'User ID ไม่ถูกต้อง' });
  }

  const avatarStr = String(avatar || '').trim();
  if (avatarStr) {
    if (!/^data:image\/(png|jpeg|jpg|webp|gif);base64,/.test(avatarStr)) {
      return res.status(400).json({ ok: false, error: 'รองรับเฉพาะไฟล์รูปภาพ PNG, JPG, WEBP หรือ GIF' });
    }
    if (avatarStr.length > 2 * 1024 * 1024) {
      return res.status(400).json({ ok: false, error: 'ขนาดรูปภาพใหญ่เกินไป (สูงสุด 2MB)' });
    }
  }

  try {
    const found = db.prepare('SELECT id, username, email FROM users WHERE id = ?').get(userId);
    if (!found) {
      return res.status(404).json({ ok: false, error: 'ไม่พบบัญชีผู้ใช้' });
    }

    db.prepare('UPDATE users SET avatar = ? WHERE id = ?').run(avatarStr, userId);

    return res.json({
      ok: true,
      user: {
        id: found.id,
        username: found.username,
        email: found.email,
        avatar: avatarStr,
      },
    });
  } catch (err) {
    console.error('Update avatar error:', err);
    return res.status(500).json({ ok: false, error: 'ไม่สามารถอัปโหลดรูปโปรไฟล์ได้ในขณะนี้' });
  }
});

if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
      return res.sendFile(path.join(distPath, 'index.html'));
    }
    return next();
  });
}

app.listen(PORT, () => {
  console.log(`Comsue Gaming API running at http://localhost:${PORT}`);
});
