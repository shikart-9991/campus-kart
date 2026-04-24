import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { COLLEGES } from '../../utils/constants';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function SettingsTab() {
  const { user, updateUser } = useAuth();

  const [profile, setProfile] = useState({
    firstName: user?.firstName || '',
    lastName:  user?.lastName  || '',
    phone:     user?.phone     || '',
    college:   user?.college   || '',
    bio:       user?.bio       || '',
  });
  const [passwords, setPasswords] = useState({
    currentPassword: '', newPassword: '', confirm: '',
  });
  const [profileLoading, setProfileLoading] = useState(false);
  const [passLoading, setPassLoading]       = useState(false);
  const [passErrors, setPassErrors]         = useState({});

  const setP = (k) => (e) => setProfile((f) => ({ ...f, [k]: e.target.value }));
  const setPw = (k) => (e) => {
    setPasswords((f) => ({ ...f, [k]: e.target.value }));
    setPassErrors((er) => ({ ...er, [k]: '' }));
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    try {
      const { data } = await api.put('/auth/update-profile', profile);
      updateUser(data.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!passwords.currentPassword) errs.currentPassword = 'Enter current password';
    if (!passwords.newPassword)     errs.newPassword = 'Enter a new password';
    else if (passwords.newPassword.length < 6) errs.newPassword = 'Min 6 characters';
    if (passwords.newPassword !== passwords.confirm) errs.confirm = 'Passwords do not match';
    if (Object.keys(errs).length) { setPassErrors(errs); return; }

    setPassLoading(true);
    try {
      await api.put('/auth/change-password', {
        currentPassword: passwords.currentPassword,
        newPassword:     passwords.newPassword,
      });
      toast.success('Password changed');
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed';
      toast.error(msg);
      if (msg.toLowerCase().includes('current')) {
        setPassErrors({ currentPassword: msg });
      }
    } finally {
      setPassLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* Profile info */}
      <form onSubmit={handleProfileSave} style={S.card}>
        <div style={S.cardTitle}>Profile Information</div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="form-group">
            <label className="form-label">First Name</label>
            <input className="form-input" value={profile.firstName} onChange={setP('firstName')} required />
          </div>
          <div className="form-group">
            <label className="form-label">Last Name</label>
            <input className="form-input" value={profile.lastName} onChange={setP('lastName')} required />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Email</label>
          <input
            className="form-input"
            value={user?.email}
            disabled
            style={{ background: '#F8F8FC', color: '#8B8DA0', cursor: 'not-allowed' }}
          />
          <div style={{ fontSize: 11, color: '#8B8DA0', marginTop: 3 }}>Email cannot be changed</div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="form-group">
            <label className="form-label">Phone (optional)</label>
            <input className="form-input" value={profile.phone} onChange={setP('phone')} placeholder="+91 98765 43210" />
          </div>
          <div className="form-group">
            <label className="form-label">College</label>
            <select className="form-input" value={profile.college} onChange={setP('college')}>
              {COLLEGES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">
            Bio <span style={{ color: '#8B8DA0', fontWeight: 400, textTransform: 'none' }}>— optional, max 300 chars</span>
          </label>
          <textarea
            className="form-input"
            rows={3}
            value={profile.bio}
            onChange={setP('bio')}
            placeholder="Tell buyers a little about yourself…"
            maxLength={300}
            style={{ resize: 'vertical' }}
          />
          <div style={{ textAlign: 'right', fontSize: 11, color: '#8B8DA0', marginTop: 3 }}>
            {profile.bio.length}/300
          </div>
        </div>

        <button type="submit" className="btn btn-amber" style={{ marginTop: 4 }} disabled={profileLoading}>
          {profileLoading ? 'Saving…' : 'Save Changes'}
        </button>
      </form>

      {/* Change password */}
      <form onSubmit={handlePasswordChange} style={S.card}>
        <div style={S.cardTitle}>Change Password</div>

        {[
          { k: 'currentPassword', label: 'Current Password', placeholder: '••••••••' },
          { k: 'newPassword',     label: 'New Password',     placeholder: 'Min 6 characters' },
          { k: 'confirm',         label: 'Confirm Password', placeholder: 'Repeat new password' },
        ].map(({ k, label, placeholder }) => (
          <div className="form-group" key={k}>
            <label className="form-label">{label}</label>
            <input
              className={`form-input ${passErrors[k] ? 'error' : ''}`}
              type="password"
              placeholder={placeholder}
              value={passwords[k]}
              onChange={setPw(k)}
              autoComplete={k === 'currentPassword' ? 'current-password' : 'new-password'}
            />
            {passErrors[k] && <div className="form-error">{passErrors[k]}</div>}
          </div>
        ))}

        <button type="submit" className="btn btn-navy" disabled={passLoading}>
          {passLoading ? 'Changing…' : 'Change Password'}
        </button>
      </form>

      {/* Account info */}
      <div style={S.card}>
        <div style={S.cardTitle}>Account</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {[
            { label: 'Member since', value: new Date(user?.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) },
            { label: 'Account role',  value: user?.role ?? 'user' },
          ].map(({ label, value }) => (
            <div key={label} style={{ background: '#F8F8FC', borderRadius: 8, padding: '10px 12px' }}>
              <div style={{ fontSize: 10, color: '#8B8DA0', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 3 }}>{label}</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#1A1A2E', textTransform: 'capitalize' }}>{value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const S = {
  card: {
    background: '#FFF', border: '1px solid #E8E8F0',
    borderRadius: 12, padding: 20,
    display: 'flex', flexDirection: 'column', gap: 0,
  },
  cardTitle: {
    fontFamily: "'Syne',sans-serif", fontWeight: 700,
    fontSize: 15, color: '#1A1A2E', marginBottom: 16,
    paddingBottom: 12, borderBottom: '1px solid #E8E8F0',
  },
};
