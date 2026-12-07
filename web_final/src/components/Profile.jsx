import { useState } from "react";
import { updateUsername, updateEmail, updatePassword } from "../utils/auth";
import "../App.css"
function Profile({ currentUser, libraryGames = [], onBack }) {
    const [activeModal, setActiveModal] = useState(null)
    const [newUsername, setNewUsername] = useState('')
    const [currentPassword, setCurrentPassword] = useState('')
    const [newEmail, setNewEmail] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [displayUsername, setDisplayUsername] = useState(
        currentUser?.username || "Player"
    )
    const handleUsernameSave = async () => {
        const result = await updateUsername({
            userId: currentUser.id,
            newUsername,
            currentPassword
        })
        if (!result.ok) {
            alert(result.error)
            return
        }
        setDisplayUsername(newUsername);
        setNewUsername('')
        setCurrentPassword('')
        setActiveModal(null)
        alert("อัปเดตชื่อผู้ใช้แ้ล้ว")
    }
    const [displayEmail, setDisplayEmail] = useState(
        currentUser?.email || ''
    )
    const handleEmailSave = async () => {
        const result = await updateEmail({
            userId: currentUser.id,
            newEmail,
            currentPassword
        })
        if (!result.ok) {
            alert(result.error)
            return
        }
        setDisplayEmail(result.user.email)
        setNewEmail('')
        setCurrentPassword('')
        setActiveModal(null)
        alert("Email อัปเดตแล้ว")
    }
    const handlePasswordSave = async () => {
        if (newPassword.length < 6) {
            alert('รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัว');
            return
        }
        if (newPassword !== confirmPassword) {
            alert("รหัสผ่านใหม่ไม่ตรงกัน")
            return
        }
        const result = await updatePassword({
            userId: currentUser.id,
            currentPassword,
            newPassword
        })
        if (!result.ok) {
            console.log("PASSWORD API ERROR:", result.error);
            alert(result.error)
            return
        }

        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
        setActiveModal(null)
        alert("Password อัปเดตแล้ว")
    }
    return (
        <main className="profile-page">

            {/* Profile Header */}
            <section className="steam-profile-header">
                <div className="steam-avatar">
                    <i className="bi bi-person-fill"></i>
                </div>

                <div className="steam-user-info">
                    <span className="profile-label">PLAYER PROFILE</span>
                    <h1>{displayUsername}</h1>
                    <p>{displayEmail}</p>
                    <span className="player-status">
                        <span className="status-dot"></span>
                        Online
                    </span>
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
                    <button onClick={() => setActiveModal('username')}>Edit</button>
                </div>
                {activeModal === 'username' && (
                    <div className="profile-modal">
                        <h2>Change Username</h2>
                        <label>New Username</label>
                        <input type="text" placeholder="Enter your new username" value={newUsername} onChange={(e) => setNewUsername(e.target.value)} />
                        <label>Current Password</label>
                        <input type="password" placeholder="Enter your password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
                        <div className="modal-action">
                            <button onClick={() => setActiveModal(null)}>Close</button>
                            <button onClick={handleUsernameSave}>Save</button>
                        </div>
                    </div>
                )}

                <div className="steam-setting-row">
                    <div>
                        <h3>Email Address</h3>
                        <p>Manage your email address</p>
                    </div>
                    <button onClick={() => setActiveModal('email')}>Edit</button>
                </div>
                {activeModal === 'email' && (
                    <div className="profile-modal">
                        <h2>Change Email</h2>
                        <label>New Email</label>
                        <input type="email" placeholder="Enter your new email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} />
                        <label>Current Password</label>
                        <input type="password" placeholder="Enter your password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
                        <div className="modal-action">
                            <button onClick={() => setActiveModal(null)}>Close</button>
                            <button onClick={handleEmailSave}>Save</button>
                        </div>
                    </div>
                )}

                <div className="steam-setting-row">
                    <div>
                        <h3>Password</h3>
                        <p>Keep your account secure</p>
                    </div>
                    <button onClick={() => setActiveModal('password')}>Edit</button>
                </div>
                {activeModal === 'password' && (
                    <div className="profile-modal">
                        <h2>Change Password</h2>
                        <label>Current Password</label>
                        <input type="password" placeholder="Enter your password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
                        <label>New Password</label>
                        <input type="password" placeholder="Enter your new password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                        <label>Confirm New Password</label>
                        <input type="password" placeholder="Enter your confirm new password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                        <div className="modal-action">
                            <button onClick={() => setActiveModal(null)}>Close</button>
                            <button onClick={handlePasswordSave}>Save</button>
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
                <button className="back-home-btn" onClick={onBack}>
                    <i className="bi bi-arrow-left"></i>
                    Back to Home
                </button>
            </div>

        </main>
    );
}

export default Profile;
