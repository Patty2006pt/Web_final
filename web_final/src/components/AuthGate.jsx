import { useState } from 'react';
import { loginUser, registerUser } from '../utils/auth';
import {
  CheckCircleIcon,
  ComsueLogo,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
  UserIcon,
} from './Icons';

export default function AuthGate({ onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [errorMsg, setErrorMsg] = useState('');

  // Login fields
  const [identifier, setIdentifier] = useState('');
  const [showLoginIdentifier, setShowLoginIdentifier] = useState(false);
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPwd, setShowLoginPwd] = useState(false);

  // Register fields
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [showRegPwd, setShowRegPwd] = useState(false);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMsg('');
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    const res = loginUser({ identifier, password: loginPassword });
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setErrorMsg('');
    onAuthSuccess(res.user);
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    const res = registerUser({
      username,
      email,
      password: regPassword,
      confirmPassword,
      acceptedTerms,
    });
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setErrorMsg('');
    onAuthSuccess(res.user);
  };

  const handleDemoLogin = () => {
    const res = loginUser({ identifier: 'Player_TH', password: 'password123' });
    if (res.ok) {
      setErrorMsg('');
      onAuthSuccess(res.user);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg-art" aria-hidden="true" />
      <div className="auth-bg-scrim" aria-hidden="true" />

      <header className="auth-top-bar">
        <div className="auth-brand">
          <ComsueLogo size={40} />
          <div className="brand-text">
            <span className="brand-name">COMSUE</span>
            <span className="brand-sub">GAMING</span>
          </div>
        </div>
        <span className="auth-gate-badge">กรุณาเข้าสู่ระบบก่อนเข้าชมร้านค้า</span>
      </header>

      <main className="auth-main">
        <div className="auth-card">
          <div className="auth-form-col">
            <div className="auth-tabs-pill" role="tablist" aria-label="เลือกวิธีเข้าใช้งาน">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={`auth-tab-btn ${mode === 'login' ? 'is-active' : ''}`}
                onClick={() => switchMode('login')}
              >
                เข้าสู่ระบบ
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                className={`auth-tab-btn ${mode === 'register' ? 'is-active' : ''}`}
                onClick={() => switchMode('register')}
              >
                สมัครสมาชิก
              </button>
            </div>

            {mode === 'login' ? (
              <form className="auth-form" onSubmit={handleLoginSubmit} noValidate>
                <div className="auth-heading">
                  <h1>ยินดีต้อนรับกลับมา</h1>
                  <p>ลงชื่อเข้าใช้ด้วยบัญชี Comsue Gaming เพื่อเข้าสู่หน้าร้านค้าและคลังเกม</p>
                </div>

                {errorMsg && (
                  <div className="auth-error-box" role="alert">
                    {errorMsg}
                  </div>
                )}

                <label className="auth-field">
                  <span>ชื่อผู้ใช้ หรือ อีเมล</span>
                  <div className="auth-input-wrap">
                    <span className="auth-input-icon">
                      <UserIcon size={17} />
                    </span>
                    <input
                      name="identifier"
                      type={showLoginIdentifier ? 'text' : 'password'}
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="เช่น Player_TH หรือ player@comsue.gg"
                      autoComplete="username"
                    />
                    <button
                      type="button"
                      className="auth-eye-btn"
                      onClick={() => setShowLoginIdentifier((prev) => !prev)}
                      aria-label={showLoginIdentifier ? 'ซ่อนชื่อผู้ใช้หรืออีเมล' : 'แสดงชื่อผู้ใช้หรืออีเมล'}
                      title={showLoginIdentifier ? 'ซ่อนชื่อผู้ใช้หรืออีเมล' : 'แสดงชื่อผู้ใช้หรืออีเมล'}
                    >
                      {showLoginIdentifier ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
                    </button>
                  </div>
                </label>

                <label className="auth-field">
                  <span>รหัสผ่าน</span>
                  <div className="auth-input-wrap">
                    <span className="auth-input-icon">
                      <LockIcon size={17} />
                    </span>
                    <input
                      name="password"
                      type={showLoginPwd ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="กรอกรหัสผ่านของคุณ"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      className="auth-eye-btn"
                      onClick={() => setShowLoginPwd((prev) => !prev)}
                      aria-label={showLoginPwd ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                      title={showLoginPwd ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                    >
                      {showLoginPwd ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
                    </button>
                  </div>
                </label>

                <button type="submit" className="auth-submit-blue">
                  เข้าสู่ระบบร้านค้า
                </button>

                <div className="auth-demo-box">
                  <div className="auth-demo-text">
                    <strong>บัญชีทดลองใช้งานด่วน</strong>
                    <span>ID: <code>Player_TH</code> · Pass: <code>password123</code></span>
                  </div>
                  <button
                    type="button"
                    className="auth-demo-btn"
                    onClick={handleDemoLogin}
                  >
                    เข้าสู่ระบบทันที
                  </button>
                </div>

                <p className="auth-switch-hint">
                  ยังไม่มีบัญชีใช่ไหม?{' '}
                  <button type="button" onClick={() => switchMode('register')}>
                    สมัครสมาชิกฟรีที่นี่
                  </button>
                </p>
              </form>
            ) : (
              <form className="auth-form" onSubmit={handleRegisterSubmit} noValidate>
                <div className="auth-heading">
                  <h1>สร้างบัญชี Comsue Gaming</h1>
                  <p>สมัครสมาชิกใหม่ฟรี เพื่อรับโปรโมชันเกมลดราคาและบันทึกรายการโปรด</p>
                </div>

                {errorMsg && (
                  <div className="auth-error-box" role="alert">
                    {errorMsg}
                  </div>
                )}

                <label className="auth-field">
                  <span>ชื่อผู้ใช้ (Username)</span>
                  <div className="auth-input-wrap">
                    <span className="auth-input-icon">
                      <UserIcon size={17} />
                    </span>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="ตัวอักษรอังกฤษ/ตัวเลข 3 ตัวขึ้นไป"
                      autoComplete="username"
                    />
                  </div>
                </label>

                <label className="auth-field">
                  <span>อีเมล</span>
                  <div className="auth-input-wrap">
                    <span className="auth-input-icon">
                      <MailIcon size={17} />
                    </span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      autoComplete="email"
                    />
                  </div>
                </label>

                <div className="auth-two-cols">
                  <label className="auth-field">
                    <span>รหัสผ่าน</span>
                    <div className="auth-input-wrap">
                      <span className="auth-input-icon">
                        <LockIcon size={17} />
                      </span>
                      <input
                        type={showRegPwd ? 'text' : 'password'}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="อย่างน้อย 6 ตัวอักษร"
                        autoComplete="new-password"
                      />
                      <button
                        type="button"
                        className="auth-eye-btn"
                        onClick={() => setShowRegPwd((prev) => !prev)}
                        aria-label={showRegPwd ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                      >
                        {showRegPwd ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
                      </button>
                    </div>
                  </label>

                  <label className="auth-field">
                    <span>ยืนยันรหัสผ่าน</span>
                    <div className="auth-input-wrap">
                      <span className="auth-input-icon">
                        <LockIcon size={17} />
                      </span>
                      <input
                        type={showRegPwd ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="พิมพ์รหัสผ่านอีกครั้ง"
                        autoComplete="new-password"
                      />
                    </div>
                  </label>
                </div>

                <label className="auth-checkbox-row">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                  />
                  <span>ฉันยอมรับเงื่อนไขการให้บริการและนโยบายความเป็นส่วนตัวของ Comsue Gaming</span>
                </label>

                <button type="submit" className="btn-steam-green auth-submit-green">
                  สร้างบัญชีและเข้าสู่ร้านค้า
                </button>

                <p className="auth-switch-hint">
                  มีบัญชีอยู่แล้ว?{' '}
                  <button type="button" onClick={() => switchMode('login')}>
                    กลับไปเข้าสู่ระบบ
                  </button>
                </p>
              </form>
            )}
          </div>

          <aside className="auth-info-col">
            <div className="auth-showcase-card">
              <img
                src="/games/aether-blade.jpg"
                alt="Aether Blade: Eclipse"
                className="auth-showcase-img"
              />
              <div className="auth-showcase-overlay" />
              <div className="auth-showcase-caption">
                <span className="discount-pill">MEMBER ONLY</span>
                <h3>เข้าสู่โลกเกมดิจิทัลสไตล์ Steam</h3>
              </div>
            </div>

            <div className="auth-perks-box">
              <h4>สิทธิพิเศษสำหรับสมาชิกที่เข้าสู่ระบบ</h4>
              <ul>
                <li>
                  <CheckCircleIcon size={16} />
                  <span>เข้าถึงโปรโมชันพิเศษ ลดสูงสุด 70%</span>
                </li>
                <li>
                  <CheckCircleIcon size={16} />
                  <span>บันทึกรายการเกมที่อยากได้และตะกร้าสินค้าส่วนตัว</span>
                </li>
                <li>
                  <CheckCircleIcon size={16} />
                  <span>เช็คเกมแนะนำ เกมออกใหม่ และเกมเล่นฟรีครบในที่เดียว</span>
                </li>
              </ul>
            </div>

            <div className="auth-mini-thumbs">
              <img src="/games/cyber-drift.jpg" alt="Neon Bangkok 2099" />
              <img src="/games/starbound-odyssey.jpg" alt="Starbound Odyssey" />
              <img src="/games/whisper-hollow.jpg" alt="Whisper of the Hollow" />
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
