import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function Topbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setDropOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    logout();
    setDropOpen(false);
    toast.success('Logged out');
    navigate('/');
  };

  const initials = user
    ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()
    : '';

  return (
    <header style={styles.bar}>
      {/* Logo */}
      <Link to="/" style={styles.logo}>
        Campus<span style={{ color: '#F5A623' }}>Kart</span>
      </Link>

      {/* Nav links */}
      <nav style={styles.nav}>
        {[
          { to: '/',        label: 'Home'     },
          { to: '/browse',  label: 'Browse'   },
          { to: '/demands', label: 'Demands'  },
          { to: '/sell',    label: 'Sell / Rent' },
        ].map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            style={({ isActive }) => ({
              ...styles.navLink,
              ...(isActive ? styles.navLinkActive : {}),
            })}
          >
            {label}
          </NavLink>
        ))}
        {isAdmin && (
          <NavLink
            to="/admin"
            style={({ isActive }) => ({
              ...styles.navLink,
              ...(isActive ? styles.navLinkActive : {}),
              color: isActive ? '#F5A623' : 'rgba(255,255,255,0.5)',
            })}
          >
            Admin
          </NavLink>
        )}
      </nav>

      {/* Right side */}
      <div style={styles.right}>
        {isAuthenticated ? (
          <div style={{ position: 'relative' }} ref={dropRef}>
            <button
              onClick={() => setDropOpen((o) => !o)}
              style={styles.avatarBtn}
              title={`${user.firstName} ${user.lastName}`}
            >
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={initials}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
                />
              ) : (
                initials
              )}
            </button>

            {dropOpen && (
              <div style={styles.dropdown}>
                <div style={styles.dropHeader}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: '#1A1A2E' }}>
                    {user.firstName} {user.lastName}
                  </div>
                  <div style={{ fontSize: 12, color: '#8B8DA0', marginTop: 2 }}>
                    {user.college}
                  </div>
                </div>
                <div style={styles.dropDivider} />
                {[
                  { to: '/profile', label: '👤  My Profile' },
                  { to: '/sell',    label: '➕  New Listing' },
                ].map(({ to, label }) => (
                  <Link
                    key={to}
                    to={to}
                    onClick={() => setDropOpen(false)}
                    style={styles.dropItem}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#F8F8FC')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    {label}
                  </Link>
                ))}
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setDropOpen(false)}
                    style={styles.dropItem}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#F8F8FC')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    ⚙️  Admin Panel
                  </Link>
                )}
                <div style={styles.dropDivider} />
                <button
                  onClick={handleLogout}
                  style={{ ...styles.dropItem, color: '#EF4444', width: '100%', textAlign: 'left', background: 'none', border: 'none' }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = '#FFF5F5')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  🚪  Log Out
                </button>
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 8 }}>
            <Link to="/login" className="btn btn-ghost btn-sm">Log In</Link>
            <Link to="/register" className="btn btn-amber btn-sm">Sign Up</Link>
          </div>
        )}
      </div>
    </header>
  );
}

const styles = {
  bar: {
    background: '#1A1A2E',
    height: 56,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 24px',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    borderBottom: '1px solid rgba(255,255,255,0.06)',
  },
  logo: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: 18,
    color: '#FFFFFF',
    letterSpacing: '-0.3px',
    textDecoration: 'none',
  },
  nav: {
    display: 'flex',
    gap: 2,
    alignItems: 'center',
  },
  navLink: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 13,
    fontWeight: 500,
    padding: '6px 12px',
    borderRadius: 6,
    textDecoration: 'none',
    transition: 'all 0.15s',
  },
  navLinkActive: {
    color: '#FFFFFF',
    background: 'rgba(255,255,255,0.1)',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  avatarBtn: {
    width: 34,
    height: 34,
    borderRadius: '50%',
    background: '#F5A623',
    color: '#1A1A2E',
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: 12,
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  dropdown: {
    position: 'absolute',
    top: 42,
    right: 0,
    background: '#FFFFFF',
    border: '1px solid #E8E8F0',
    borderRadius: 12,
    boxShadow: '0 8px 24px rgba(26,26,46,0.14)',
    minWidth: 200,
    overflow: 'hidden',
    zIndex: 200,
  },
  dropHeader: {
    padding: '14px 16px 10px',
  },
  dropDivider: {
    borderTop: '1px solid #E8E8F0',
    margin: '4px 0',
  },
  dropItem: {
    display: 'block',
    padding: '9px 16px',
    fontSize: 13,
    color: '#1A1A2E',
    textDecoration: 'none',
    cursor: 'pointer',
    transition: 'background 0.1s',
  },
};
