import React, { useState, useContext } from 'react';
import { User, Key, Shield, Camera } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import API from '../services/api';

export const Profile = () => {
  const { user, updateProfileState } = useContext(AuthContext);

  const [name, setName] = useState(user?.name || '');
  const [profilePicUrl, setProfilePicUrl] = useState(user?.profilePicUrl || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [bio, setBio] = useState(user?.bio || '');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [profileMsg, setProfileMsg] = useState({ text: '', isError: false });
  const [passwordMsg, setPasswordMsg] = useState({ text: '', isError: false });

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileMsg({ text: '', isError: false });

    try {
      const { data } = await API.put('/users/profile', { name, profilePicUrl, phone, bio });
      updateProfileState(data);
      setProfileMsg({ text: 'Profile details updated successfully!', isError: false });
    } catch (error) {
      setProfileMsg({ text: error.response?.data?.message || 'Failed to update profile', isError: true });
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMsg({ text: '', isError: false });

    if (newPassword.length < 6) {
      setPasswordMsg({ text: 'New password must be at least 6 characters long', isError: true });
      return;
    }

    try {
      await API.put('/users/change-password', { currentPassword, newPassword });
      setPasswordMsg({ text: 'Password updated successfully!', isError: false });
      setCurrentPassword('');
      setNewPassword('');
    } catch (error) {
      setPasswordMsg({ text: error.response?.data?.message || 'Failed to change password', isError: true });
    }
  };

  return (
    <div className="container" style={{ marginTop: '2.5rem', marginBottom: '4rem', maxWidth: '750px' }}>
      <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.4rem' }}>Account Profile Settings</h1>
      <p style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '2rem' }}>Manage personal info, avatar URL, and security credentials.</p>

      {/* Profile Info Form */}
      <div className="glass-card" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <User size={20} color="#4f46e5" /> Personal Details
        </h3>

        {profileMsg.text && (
          <div className={`badge ${profileMsg.isError ? 'badge-danger' : 'badge-success'}`} style={{ width: '100%', marginBottom: '1rem', padding: '0.5rem' }}>
            {profileMsg.text}
          </div>
        )}

        <form onSubmit={handleUpdateProfile}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '1.5rem' }}>
            <img
              src={profilePicUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
              alt={name}
              style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #4f46e5' }}
            />
            <div style={{ flex: 1 }}>
              <label style={{ fontWeight: 600, fontSize: '0.85rem' }}>Profile Picture (Upload from Device or paste URL)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      setProfilePicUrl(reader.result);
                    };
                    reader.readAsDataURL(file);
                  }
                }}
                style={{ fontSize: '0.85rem', marginBottom: '0.4rem', display: 'block' }}
              />
              <input
                type="text"
                className="form-control"
                placeholder="Or paste image URL (https://...)"
                value={profilePicUrl}
                onChange={(e) => setProfilePicUrl(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" className="form-control" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <input type="text" className="form-control" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 555-0199" />
            </div>
          </div>

          <div className="form-group">
            <label>Short Bio</label>
            <textarea className="form-control" rows="3" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Introduce yourself..." />
          </div>

          <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
            Save Profile Changes
          </button>
        </form>
      </div>

      {/* Change Password Form */}
      <div className="glass-card" style={{ padding: '2rem' }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Key size={20} color="#4f46e5" /> Change Password
        </h3>

        {passwordMsg.text && (
          <div className={`badge ${passwordMsg.isError ? 'badge-danger' : 'badge-success'}`} style={{ width: '100%', marginBottom: '1rem', padding: '0.5rem' }}>
            {passwordMsg.text}
          </div>
        )}

        <form onSubmit={handleChangePassword}>
          <div className="form-group">
            <label>Current Password</label>
            <input type="password" className="form-control" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
          </div>

          <div className="form-group">
            <label>New Password</label>
            <input type="password" className="form-control" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
          </div>

          <button type="submit" className="btn btn-secondary" style={{ marginTop: '0.5rem' }}>
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
