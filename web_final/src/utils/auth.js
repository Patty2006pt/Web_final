const USERS_KEY = 'comsue_gaming_users_v1';
const SESSION_KEY = 'comsue_gaming_session_v1';

const DEFAULT_DEMO_USERS = [
  {
    id: 'user-demo-th',
    username: 'Player_TH',
    email: 'player@comsue.gg',
    password: 'password123',
    createdAt: '2026-12-01T00:00:00.000Z',
  },
];

function safeReadJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function getStoredUsers() {
  const existing = safeReadJSON(USERS_KEY, null);
  if (Array.isArray(existing) && existing.length > 0) {
    return existing;
  }
  safeWriteJSON(USERS_KEY, DEFAULT_DEMO_USERS);
  return DEFAULT_DEMO_USERS;
}

export function getCurrentUser() {
  const session = safeReadJSON(SESSION_KEY, null);
  if (!session || !session.id) return null;
  const users = getStoredUsers();
  const matched = users.find((u) => u.id === session.id);
  if (!matched) return null;
  return {
    id: matched.id,
    username: matched.username,
    email: matched.email,
  };
}

export function registerUser({ username, email, password, confirmPassword, acceptedTerms }) {
  const cleanUsername = username.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (cleanUsername.length < 3) {
    return { ok: false, error: 'ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร' };
  }
  if (!/^[a-zA-Z0-9_.-]+$/.test(cleanUsername)) {
    return { ok: false, error: 'ชื่อผู้ใช้ใช้ได้เฉพาะตัวอักษรอังกฤษ ตัวเลข และ _ . -' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, error: 'รูปแบบอีเมลไม่ถูกต้อง' };
  }
  if (password.length < 6) {
    return { ok: false, error: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' };
  }
  if (password !== confirmPassword) {
    return { ok: false, error: 'รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน' };
  }
  if (!acceptedTerms) {
    return { ok: false, error: 'กรุณายอมรับข้อตกลงการใช้งานก่อนสมัครสมาชิก' };
  }

  const users = getStoredUsers();
  const dupUser = users.find(
    (u) => u.username.toLowerCase() === cleanUsername.toLowerCase()
  );
  if (dupUser) {
    return { ok: false, error: 'ชื่อผู้ใช้นี้ถูกใช้งานแล้ว กรุณาใช้ชื่ออื่น' };
  }

  const dupEmail = users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (dupEmail) {
    return { ok: false, error: 'อีเมลนี้ถูกลงทะเบียนไว้แล้ว' };
  }

  const newUser = {
    id: `user-${Date.now()}`,
    username: cleanUsername,
    email: cleanEmail,
    password,
    createdAt: new Date().toISOString(),
  };

  safeWriteJSON(USERS_KEY, [...users, newUser]);

  const publicUser = {
    id: newUser.id,
    username: newUser.username,
    email: newUser.email,
  };
  safeWriteJSON(SESSION_KEY, publicUser);

  return { ok: true, user: publicUser };
}

export function loginUser({ identifier, password }) {
  const cleanId = identifier.trim().toLowerCase();
  if (!cleanId) {
    return { ok: false, error: 'กรุณากรอกชื่อผู้ใช้หรืออีเมล' };
  }
  if (!password) {
    return { ok: false, error: 'กรุณากรอกรหัสผ่าน' };
  }

  const users = getStoredUsers();
  const found = users.find(
    (u) => u.username.toLowerCase() === cleanId || u.email.toLowerCase() === cleanId
  );

  if (!found) {
    return { ok: false, error: 'ไม่พบบัญชีผู้ใช้หรืออีเมลนี้ในระบบ' };
  }
  if (found.password !== password) {
    return { ok: false, error: 'รหัสผ่านไม่ถูกต้อง' };
  }

  const publicUser = {
    id: found.id,
    username: found.username,
    email: found.email,
  };
  safeWriteJSON(SESSION_KEY, publicUser);

  return { ok: true, user: publicUser };
}

export function logoutUser() {
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore
  }
}

export function getUserLibraryData(userId) {
  return safeReadJSON(`comsue_prefs_${userId}`, {
    cartIds: ['whisper-of-the-hollow'],
    wishlistIds: ['neon-bangkok-2099', 'aether-blade-eclipse'],
  });
}

export function saveUserLibraryData(userId, data) {
  if (!userId) return;
  safeWriteJSON(`comsue_prefs_${userId}`, data);
}
