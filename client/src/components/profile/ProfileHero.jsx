import React, { useRef } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function ProfileHero({ user, isOwner, onAvatarUpdate }) {
  const fileRef = useRef(null);

  const initials = user
    ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase()
    : '??';

  const stars = Math.round(user?.rating || 0);

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5MB'); return; }
    const fd = new FormData();
    fd.append('avatar', file);
    try {
      const { data } = await api.put('/auth/update-profile', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Avatar updated');
      onAvatarUpdate?.(data.user);
    } catch {
      toast.error('Failed to update avatar');
    }
  };

  return (
    <div style={S.hero}>
      {/* Cover gradient */}
      <div style={S.cover} />

      <div className="container">
        <div style={S.body}>
          {/* Avatar */}
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <div style={S.avatar}>
              {user?.avatar ? (
                <img src={user.avatar} alt={initials} style={S.avatarImg} />
              ) : (
                <span style={S.avatarInitials}>{initials}</span>
              )}
            </div>
            {isOwner && (
              <>
                <button style={S.avatarEdit} onClick={() => fileRef.current.click()} title="Change photo">
                  📷
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleAvatarChange}
                />
              </>
            )}
          </div>

          {/* Info */}
          <div style={S.info}>
            <h1 style={S.name}>{user?.firstName} {user?.lastName}</h1>
            <div style={S.meta}>
              <span>🎓 {user?.college}</span>
              {user?.rating > 0 && (
                <span style={S.rating}>
                  {'★'.repeat(stars)}{'☆'.repeat(5 - stars)}
                  <span style={{ marginLeft: 4, color: 'rgba(255,255,255,0.5)' }}>
                    ({user.totalReviews} review{user.totalReviews !== 1 ? 's' : ''})
                  </span>
                </span>
              )}
            </div>
            {user?.bio && <p style={S.bio}>{user.bio}</p>}
          </div>

          {/* Stats */}
          <div style={S.statsRow}>
            {[
              { num: user?.rating > 0 ? user.rating.toFixed(1) : '—', label: 'Rating' },
              { num: user?.totalReviews ?? 0,                          label: 'Reviews' },
            ].map(({ num, label }) => (
              <div key={label} style={S.stat}>
                <div style={S.statNum}>{num}</div>
                <div style={S.statLabel}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const S = {
  hero: { background: '#1A1A2E', position: 'relative', paddingBottom: 0 },
  cover: {
    position: 'absolute', inset: 0,
    background: 'linear-gradient(135deg,#16213E 0%,#0F3460 100%)',
    opacity: 0.6,
  },
  body: {
    position: 'relative', zIndex: 1,
    display: 'flex', alignItems: 'flex-end',
    gap: 20, padding: '28px 0 20px', flexWrap: 'wrap',
  },
  avatar: {
    width: 80, height: 80, borderRadius: '50%',
    background: '#F5A623', border: '3px solid rgba(255,255,255,0.15)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden', flexShrink: 0,
  },
  avatarImg: { width: '100%', height: '100%', objectFit: 'cover' },
  avatarInitials: {
    fontFamily: "'Syne',sans-serif", fontWeight: 800,
    fontSize: 28, color: '#1A1A2E',
  },
  avatarEdit: {
    position: 'absolute', bottom: 0, right: 0,
    width: 26, height: 26, borderRadius: '50%',
    background: '#F5A623', border: '2px solid #1A1A2E',
    fontSize: 12, cursor: 'pointer', display: 'flex',
    alignItems: 'center', justifyContent: 'center',
  },
  info: { flex: 1, minWidth: 0 },
  name: {
    fontFamily: "'Syne',sans-serif", fontSize: 24,
    fontWeight: 800, color: '#FFFFFF', marginBottom: 6,
  },
  meta: {
    display: 'flex', gap: 14, flexWrap: 'wrap',
    fontSize: 13, color: 'rgba(255,255,255,0.55)', marginBottom: 6,
  },
  rating: { color: '#F5A623', fontSize: 13 },
  bio: {
    fontSize: 13, color: 'rgba(255,255,255,0.45)',
    maxWidth: 420, lineHeight: 1.5, margin: 0,
  },
  statsRow: { display: 'flex', gap: 20, alignItems: 'flex-end', flexShrink: 0 },
  stat: { textAlign: 'center' },
  statNum: {
    fontFamily: "'Syne',sans-serif", fontSize: 22,
    fontWeight: 700, color: '#F5A623',
  },
  statLabel: {
    fontSize: 10, color: 'rgba(255,255,255,0.4)',
    textTransform: 'uppercase', letterSpacing: '0.5px',
  },
};
