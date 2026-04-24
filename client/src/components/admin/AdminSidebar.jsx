import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const NAV = [
  {
    section: 'Overview',
    items: [
      { path: '/admin',          icon: '📊', label: 'Dashboard', exact: true },
    ],
  },
  {
    section: 'Content',
    items: [
      { path: '/admin/listings', icon: '📦', label: 'Listings' },
      { path: '/admin/users',    icon: '👥', label: 'Users'    },
      { path: '/admin/demands',  icon: '📋', label: 'Demands'  },
    ],
  },
  {
    section: 'Support',
    items: [
      { path: '/admin/feedback', icon: '💬', label: 'Feedback' },
    ],
  },
];

export default function AdminSidebar({ newFeedbackCount }) {
  const location   = useLocation();
  const navigate   = useNavigate();
  const { logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  const isActive = (path, exact) =>
    exact ? location.pathname === path : location.pathname.startsWith(path);

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/');
  };

  const width = collapsed ? 64 : 220;

  return (
    <aside style={{ ...S.sidebar, width }}>

      {/* ── Logo row ── */}
      <div style={S.logoWrap}>
        {!collapsed && (
          <Link to="/" style={S.logo}>
            Campus<span style={{ color: '#F5A623' }}>Kart</span>
          </Link>
        )}
        {!collapsed && (
          <span style={S.adminTag}>ADMIN</span>
        )}
        {collapsed && (
          <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 14, color: '#F5A623' }}>CK</span>
        )}

        {/* Toggle button */}
        <button
          onClick={() => setCollapsed((c) => !c)}
          style={{ ...S.toggleBtn, marginLeft: collapsed ? 0 : 'auto' }}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? '→' : '←'}
        </button>
      </div>

      {/* ── Nav ── */}
      <nav style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        {NAV.map(({ section, items }) => (
          <div key={section}>
            {/* Section label — hidden when collapsed */}
            {!collapsed && <div style={S.section}>{section}</div>}
            {collapsed   && <div style={S.sectionDivider} />}

            {items.map(({ path, icon, label, exact }) => {
              const active = isActive(path, exact);
              return (
                <Link
                  key={path}
                  to={path}
                  title={collapsed ? label : ''}
                  style={{
                    ...S.item,
                    ...(active ? S.itemActive : {}),
                    justifyContent: collapsed ? 'center' : 'flex-start',
                    padding: collapsed ? '12px 0' : '9px 16px',
                  }}
                >
                  <span style={S.itemIcon}>{icon}</span>

                  {!collapsed && <span style={{ flex: 1 }}>{label}</span>}

                  {/* Feedback badge */}
                  {label === 'Feedback' && newFeedbackCount > 0 && (
                    <span style={{
                      ...S.badge,
                      position: collapsed ? 'absolute' : 'static',
                      top: collapsed ? 6 : 'auto',
                      right: collapsed ? 6 : 'auto',
                    }}>
                      {newFeedbackCount}
                    </span>
                  )}

                  {/* Active pip */}
                  {active && !collapsed && <div style={S.activePip} />}
                  {active && collapsed  && <div style={S.activePipLeft} />}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* ── Bottom ── */}
      <div style={{ ...S.bottom, alignItems: collapsed ? 'center' : 'stretch' }}>
        {!collapsed && (
          <Link to="/" style={S.bottomLink}>← Back to Site</Link>
        )}
        {collapsed && (
          <Link to="/" title="Back to Site" style={{ fontSize: 18, marginBottom: 8 }}>🏠</Link>
        )}
        <button
          onClick={handleLogout}
          style={S.logoutBtn}
          title={collapsed ? 'Log Out' : ''}
        >
          {collapsed ? '🚪' : 'Log Out'}
        </button>
      </div>
    </aside>
  );
}

const S = {
  sidebar: {
    background: '#1A1A2E',
    display: 'flex', flexDirection: 'column',
    minHeight: '100vh', flexShrink: 0,
    position: 'sticky', top: 0, height: '100vh',
    overflowY: 'auto', overflowX: 'hidden',
    transition: 'width 0.22s cubic-bezier(0.4,0,0.2,1)',
  },
  logoWrap: {
    padding: '16px 12px',
    borderBottom: '1px solid rgba(255,255,255,0.07)',
    display: 'flex', alignItems: 'center', gap: 6,
    flexShrink: 0, minHeight: 56, overflow: 'hidden',
  },
  logo: {
    fontFamily: "'Syne',sans-serif", fontWeight: 800,
    fontSize: 16, color: '#FFFFFF', textDecoration: 'none',
    whiteSpace: 'nowrap',
  },
  adminTag: {
    fontSize: 8, fontWeight: 800, letterSpacing: '1.2px',
    background: 'rgba(239,68,68,0.25)', color: '#FCA5A5',
    padding: '2px 5px', borderRadius: 4, whiteSpace: 'nowrap',
    flexShrink: 0,
  },
  toggleBtn: {
    background: 'rgba(255,255,255,0.08)',
    border: '1px solid rgba(255,255,255,0.12)',
    color: 'rgba(255,255,255,0.6)',
    borderRadius: 6, width: 26, height: 26,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', fontSize: 12, fontWeight: 700,
    flexShrink: 0, transition: 'all .15s',
  },
  section: {
    padding: '14px 16px 5px',
    fontSize: 9, fontWeight: 700, letterSpacing: '1.5px',
    color: 'rgba(255,255,255,0.25)', textTransform: 'uppercase',
    whiteSpace: 'nowrap',
  },
  sectionDivider: {
    margin: '8px 10px 4px',
    borderTop: '1px solid rgba(255,255,255,0.08)',
  },
  item: {
    display: 'flex', alignItems: 'center', gap: 9,
    fontSize: 13, fontWeight: 500,
    color: 'rgba(255,255,255,0.5)', textDecoration: 'none',
    position: 'relative', transition: 'all .12s',
    whiteSpace: 'nowrap', overflow: 'hidden',
  },
  itemActive: {
    background: 'rgba(245,166,35,0.12)',
    color: '#F5A623', fontWeight: 600,
  },
  itemIcon: {
    fontSize: 16, width: 20, textAlign: 'center',
    flexShrink: 0, lineHeight: 1,
  },
  activePip: {
    position: 'absolute', right: 0, top: '50%',
    transform: 'translateY(-50%)',
    width: 3, height: 20, background: '#F5A623',
    borderRadius: '3px 0 0 3px',
  },
  activePipLeft: {
    position: 'absolute', left: 0, top: '50%',
    transform: 'translateY(-50%)',
    width: 3, height: 20, background: '#F5A623',
    borderRadius: '0 3px 3px 0',
  },
  badge: {
    background: '#EF4444', color: '#FFF',
    fontSize: 10, fontWeight: 800,
    padding: '1px 5px', borderRadius: 10,
    flexShrink: 0,
  },
  bottom: {
    padding: '12px 10px 20px',
    borderTop: '1px solid rgba(255,255,255,0.07)',
    display: 'flex', flexDirection: 'column', gap: 8,
    flexShrink: 0,
  },
  bottomLink: {
    fontSize: 12, color: 'rgba(255,255,255,0.35)',
    textDecoration: 'none', whiteSpace: 'nowrap',
  },
  logoutBtn: {
    background: 'rgba(239,68,68,0.1)',
    border: '1px solid rgba(239,68,68,0.2)',
    color: '#FCA5A5', borderRadius: 6, padding: '8px 0',
    fontSize: 12, fontWeight: 600, cursor: 'pointer',
    fontFamily: "'DM Sans',sans-serif", transition: 'all .12s',
    width: '100%',
  },
};
