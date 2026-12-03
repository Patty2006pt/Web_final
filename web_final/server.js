import crypto from 'node:crypto';
import express from 'express';
import db from './database/db.js';
import { rowToGame, seedGamesIfEmpty } from './database/gamesRepo.js';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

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
    .prepare('SELECT id, username, email FROM users WHERE id = ?')
    .get(req.params.id);

  if (!user) {
    return res.status(404).json({ ok: false, error: 'ไม่พบผู้ใช้งานนี้' });
  }
  return res.json({ ok: true, user });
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
      'SELECT id, username, email, password FROM users WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?)'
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

app.listen(PORT, () => {
  console.log(`Comsue Gaming API running at http://localhost:${PORT}`);
});
