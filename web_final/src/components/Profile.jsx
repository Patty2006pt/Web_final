import { useRef, useState } from 'react';
import { updateAvatar, updateEmail, updatePassword, updateUsername } from '../utils/auth';
import '../App.css';

function resizeImageToDataUrl(file, maxSize = 256) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพได้'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('ไฟล์นี้ไม่ใช่รูปภาพที่รองรับ'));
      img.onload = () => {
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;

        const canvas = document.createElement('canvas');
        canvas.width = maxSize;
        canvas.height = maxSize;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, sx, sy, side, side, 0, 0, maxSize, maxSize);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function Profile({ currentUser, libraryGames = [], onBack, onUserUpdated }) {
  const fileInputRef = useRef(null);
  const [activeModal, setActiveModal] = useState(null);
  const [newUsername, setNewUsername] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const [displayUsername, setDisplayUsername] = useState(
    currentUser?.username || 'Player'
  );
  const [displayEmail, setDisplayEmail] = useState(currentUser?.email || '');
  const [displayAvatar, setDisplayAvatar] = useState(currentUser?.avatar || '');

  const handleAvatarFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('กรุณาเลือกไฟล์รูปภาพ (PNG, JPG, WEBP หรือ GIF)');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('ไฟล์รูปภาพต้องมีขนาดไม่เกิน 5MB');
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const dataUrl = await resizeImageToDataUrl(file, 256);
      const result = await updateAvatar({
        userId: currentUser.id,
        avatar: dataUrl,
      });
      if (!result.ok) {
        alert(result.error);
        return;
      }
      setDisplayAvatar(result.user.avatar || '');
      onUserUpdated?.(result.user);
    } catch (err) {
      alert(err?.message || 'ไม่สามารถอัปโหลดรูปโปรไฟล์ได้');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = async () => {
    if (!displayAvatar || isUploadingAvatar) return;
    setIsUploadingAvatar(true);
    const result = await updateAvatar({
      userId: currentUser.id,
      avatar: '',
    });
    setIsUploadingAvatar(false);
    if (!result.ok) {
      alert(result.error);
      return;
    }
    setDisplayAvatar('');
    onUserUpdated?.(result.user);
  };

  const handleUsernameSave = async () => {
    const result = await updateUsername({
      userId: currentUser.id,
      newUsername,
      currentPassword,
    });
    if (!result.ok) {
      alert(result.error);
      return;
    }
    setDisplayUsername(result.user.username);
    onUserUpdated?.(result.user);
    setNewUsername('');
    setCurrentPassword('');
    setActiveModal(null);
    alert('อัปเดตชื่อผู้ใช้แล้ว');
  };

  const handleEmailSave = async () => {
    const result = await updateEmail({
      userId: currentUser.id,
      newEmail,
      currentPassword,
    });
    if (!result.ok) {
      alert(result.error);
      return;
    }
    setDisplayEmail(result.user.email);
    onUserUpdated?.(result.user);
    setNewEmail('');
    setCurrentPassword('');
    setActiveModal(null);
    alert('Email อัปเดตแล้ว');
  };

  const handlePasswordSave = async () => {
    if (newPassword.length < 6) {
      alert('รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัว');
      return;
    }
    if (newPassword !== confirmPassword) {
      alert('รหัสผ่านใหม่ไม่ตรงกัน');
      return;
    }
    const result = await updatePassword({
      userId: currentUser.id,
      currentPassword,
      newPassword,
    });
    if (!result.ok) {
      alert(result.error);
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setActiveModal(null);
    alert('Password อัปเดตแล้ว');
  };

  return (
    <main className="profile-page">
      {/* Profile Header */}
      <section className="steam-profile-header">
        <div className="steam-avatar-wrap">
          <div
            className="steam-avatar"
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            title="คลิกเพื่อเปลี่ยนรูปโปรไฟล์"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
          >
            {displayAvatar ? (
              <img src={displayAvatar} alt={displayUsername} className="steam-avatar-img" />
            ) : (
              <i className="bi bi-person-fill"></i>
            )}
            <span className="steam-avatar-overlay">
              <i className="bi bi-camera-fill"></i>
            </span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="visually-hidden-input"
            onChange={handleAvatarFileChange}
          />
        </div>

        <div className="steam-user-info">
          <span className="profile-label">PLAYER PROFILE</span>
          <h1>{displayUsername}</h1>
          <p>{displayEmail}</p>
          <div className="profile-header-actions">
            <span className="player-status">
              <span className="status-dot"></span>
              Online
            </span>

            <button
              type="button"
              className="avatar-upload-btn"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploadingAvatar}
            >
              <i className="bi bi-upload"></i>
              <span>{isUploadingAvatar ? 'กำลังอัปโหลด...' : 'เปลี่ยนรูปโปรไฟล์'}</span>
            </button>

            {displayAvatar && (
              <button
                type="button"
                className="avatar-remove-btn"
                onClick={handleRemoveAvatar}
                disabled={isUploadingAvatar}
              >
                ลบรูป
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Account Settings */}
      <section className="steam-section">
        <h2>Account Settings</h2>

        <div className="steam-setting-row">
          <div>
            <h3>Username</h3>
            <p>Change your player name</p>
          </div>
          <button type="button" onClick={() => setActiveModal('username')}>
            Edit
          </button>
        </div>
        {activeModal === 'username' && (
          <div className="profile-modal">
            <h2>Change Username</h2>
            <label>New Username</label>
            <input
              type="text"
              placeholder="Enter your new username"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
            />
            <label>Current Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <div className="modal-actions">
              <button type="button" onClick={() => setActiveModal(null)}>
                Close
              </button>
              <button type="button" onClick={handleUsernameSave}>
                Save
              </button>
            </div>
          </div>
        )}

        <div className="steam-setting-row">
          <div>
            <h3>Email Address</h3>
            <p>Manage your email address</p>
          </div>
          <button type="button" onClick={() => setActiveModal('email')}>
            Edit
          </button>
        </div>
        {activeModal === 'email' && (
          <div className="profile-modal">
            <h2>Change Email</h2>
            <label>New Email</label>
            <input
              type="email"
              placeholder="Enter your new email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
            />
            <label>Current Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <div className="modal-actions">
              <button type="button" onClick={() => setActiveModal(null)}>
                Close
              </button>
              <button type="button" onClick={handleEmailSave}>
                Save
              </button>
            </div>
          </div>
        )}

        <div className="steam-setting-row">
          <div>
            <h3>Password</h3>
            <p>Keep your account secure</p>
          </div>
          <button type="button" onClick={() => setActiveModal('password')}>
            Edit
          </button>
        </div>
        {activeModal === 'password' && (
          <div className="profile-modal">
            <h2>Change Password</h2>
            <label>Current Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <label>New Password</label>
            <input
              type="password"
              placeholder="Enter your new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <label>Confirm New Password</label>
            <input
              type="password"
              placeholder="Enter your confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <div className="modal-actions">
              <button type="button" onClick={() => setActiveModal(null)}>
                Close
              </button>
              <button type="button" onClick={handlePasswordSave}>
                Save
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Gaming Profile */}
      <section className="steam-section">
        <h2>Gaming Profile</h2>

        <div className="steam-stats">
          <div className="steam-stat-card">
            <i className="bi bi-controller"></i>
            <h3>{libraryGames.length}</h3>
            <p>Games Owned</p>
          </div>

          <div className="steam-stat-card">
            <i className="bi bi-trophy"></i>
            <h3>0</h3>
            <p>Achievements</p>
          </div>

          <div className="steam-stat-card">
            <i className="bi bi-star"></i>
            <h3>1</h3>
            <p>Player Level</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <div className="steam-profile-footer">
        <button type="button" className="back-home-btn" onClick={onBack}>
          <i className="bi bi-arrow-left"></i> Back to Home
        </button>
      </div>
    </main>
  );
}

export default Profile;
