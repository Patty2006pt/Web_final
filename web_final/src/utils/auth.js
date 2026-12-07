const SESSION_KEY = 'comsue_gaming_session_v1';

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

export function getCurrentUser() {
  const session = safeReadJSON(SESSION_KEY, null);
  if (!session || !session.id || !session.username) return null;
  return {
    id: session.id,
    username: session.username,
    email: session.email || '',
    avatar: session.avatar || '',
  };
}

async function postAuthJSON(url, payload) {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      return {
        ok: false,
        error: data?.error || 'เกิดข้อผิดพลาดในการเชื่อมต่อระบบบัญชีผู้ใช้',
      };
    }

    safeWriteJSON(SESSION_KEY, data.user);
    return { ok: true, user: data.user };
  } catch {
    return {
      ok: false,
      error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณารันคำสั่ง npm run server ที่พอร์ต 3000',
    };
  }
}

export async function registerUser({
  username,
  email,
  password,
  confirmPassword,
  acceptedTerms,
}) {
  return postAuthJSON('/api/register', {
    username,
    email,
    password,
    confirmPassword,
    acceptedTerms,
  });
}

export async function loginUser({ identifier, password }) {
  return postAuthJSON('/api/login', {
    identifier,
    password,
  });
}

async function postResetJSON(url, payload) {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      return {
        ok: false,
        error: data?.error || 'ไม่สามารถดำเนินการรีเซ็ตรหัสผ่านได้',
      };
    }

    return data;
  } catch {
    return {
      ok: false,
      error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณารันคำสั่ง npm run dev:all',
    };
  }
}

export async function requestPasswordReset({ identifier }) {
  return postResetJSON('/api/forgot-password', { identifier });
}

export async function confirmPasswordReset({
  identifier,
  code,
  newPassword,
  confirmPassword,
}) {
  return postResetJSON('/api/reset-password', {
    identifier,
    code,
    newPassword,
    confirmPassword,
  });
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

export async function updateUsername({userId, newUsername, currentPassword}) {
  try{
    const res = await fetch(`/api/profile/${userId}/username`, {
      method: "PUT",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        newUsername, currentPassword
      })
    })
    const data = await res.json()
    if(!res.ok || !data?.ok){
      return {
        ok: false,
        error: data?.error || "ไม่สามารถเปลี่ยน Username ได้"
      }
    }
    safeWriteJSON(SESSION_KEY, data.user)
    return {
      ok: true,
      user: data.user
    }
  } catch{
    return{
      ok: false,
      error: "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้"
    }
    
  }
  
}

export async function updateEmail({userId, newEmail, currentPassword}) {
  try{
    const res = await fetch(`/api/profile/${userId}/email`, {
      method: "PUT",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        newEmail, currentPassword
      })
    })
    const data = await res.json()
    if(!res.ok || !data?.ok){
      return {
        ok: false,
        error: data?.error || "ไม่สามารถเปลี่ยน Email ได้"
      }
    }
    safeWriteJSON(SESSION_KEY, data.user)
    return {
      ok: true,
      user: data.user
    }
  } catch{
    return{
      ok: false,
      error: "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้"
    }
    
  }
  
}

export async function updatePassword({ userId, currentPassword, newPassword }) {
  try {
    const res = await fetch(`/api/profile/${userId}/password`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        newPassword,
        currentPassword,
      }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      return {
        ok: false,
        error: data?.error || 'ไม่สามารถเปลี่ยน Password ได้',
      };
    }
    return {
      ok: true,
      user: data.user,
    };
  } catch {
    return {
      ok: false,
      error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้',
    };
  }
}

export async function updateAvatar({ userId, avatar }) {
  try {
    const res = await fetch(`/api/profile/${userId}/avatar`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ avatar }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      return {
        ok: false,
        error: data?.error || 'ไม่สามารถอัปเดตรูปโปรไฟล์ได้',
      };
    }
    safeWriteJSON(SESSION_KEY, data.user);
    return { ok: true, user: data.user };
  } catch {
    return {
      ok: false,
      error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้',
    };
  }
}



