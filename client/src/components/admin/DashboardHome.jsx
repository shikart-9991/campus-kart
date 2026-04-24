import React from 'react';
import { Link } from 'react-router-dom';

export default function DashboardHome({ stats, loading }) {
  if (loading || !stats) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', flexDirection: 'column', gap: 12 }}>
        <div className="spinner" />
        <p style={{ fontSize: 13, color: '#8B8DA0' }}>Loading dashboard…</p>
      </div>
    );
  }

  const statCards = [
    { icon: '👥', label: 'Total Users',      value: stats.totalUsers,      sub: `+${stats.thisWeek.newUsers} this week`,   color: '#3B82F6' },
    { icon: '📦', label: 'Total Listings',   value: stats.totalListings,   sub: `${stats.activeListings} active`,          color: '#F5A623' },
    { icon: '✅', label: 'Completed Orders', value: stats.completedOrders, sub: `${stats.totalOrders} total`,              color: '#22C55E' },
    { icon: '💬', label: 'New Feedback',     value: stats.newFeedback,     sub: 'Unread messages',                        color: '#EF4444' },
    { icon: '📋', label: 'Open Demands',     value: stats.openDemands,     sub: `${stats.totalDemands} total demands`,    color: '#8B5CF6' },
    { icon: '🏷️', label: 'New Listings',    value: stats.thisWeek.newListings, sub: 'This week',                         color: '#F59E0B' },
  ];

  return (
    <div style={S.page}>
      <div style={S.header}>
        <h1 style={S.title}>Dashboard</h1>
        <div style={S.headerSub}>Welcome back, Admin</div>
      </div>

      {/* Stat cards */}
      <div style={S.statsGrid}>
        {statCards.map(({ icon, label, value, sub, color }) => (
          <div key={label} style={S.statCard}>
            <div style={{ ...S.statIcon, background: color + '18' }}>
              <span style={{ fontSize: 20 }}>{icon}</span>
            </div>
            <div>
              <div style={S.statVal}>{value ?? 0}</div>
              <div style={S.statLabel}>{label}</div>
              <div style={S.statSub}>{sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick links */}
      <div style={S.quickLinks}>
        {[
          { to: '/admin/listings', label: 'Manage Listings', icon: '📦', desc: 'Review, feature, or remove listings' },
          { to: '/admin/users',    label: 'Manage Users',    icon: '👥', desc: 'Update roles, deactivate accounts'  },
          { to: '/admin/feedback', label: 'View Feedback',   icon: '💬', desc: 'Reply to user messages'             },
          { to: '/admin/demands',  label: 'View Demands',    icon: '📋', desc: 'Monitor the demand board'           },
        ].map(({ to, label, icon, desc }) => (
          <Link
            key={to} to={to} style={S.quickCard}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#F5A623'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#E8E8F0'; e.currentTarget.style.transform = 'none'; }}
          >
            <div style={S.quickIcon}>{icon}</div>
            <div style={S.quickLabel}>{label}</div>
            <div style={S.quickDesc}>{desc}</div>
            <div style={S.quickArrow}>→</div>
          </Link>
        ))}
      </div>

      {/* This week */}
      <div style={S.weekCard}>
        <div style={S.weekTitle}>📈 This Week's Activity</div>
        <div style={S.weekGrid}>
          {[
            { label: 'New Users',    value: stats.thisWeek.newUsers    },
            { label: 'New Listings', value: stats.thisWeek.newListings },
            { label: 'New Orders',   value: stats.thisWeek.newOrders   },
          ].map(({ label, value }) => (
            <div key={label} style={S.weekItem}>
              <div style={S.weekNum}>{value ?? 0}</div>
              <div style={S.weekLabel}>{label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const S = {
  page:       { padding: 28 },
  header:     { marginBottom: 24 },
  title:      { fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 24, color: '#1A1A2E', marginBottom: 2 },
  headerSub:  { fontSize: 13, color: '#8B8DA0' },
  statsGrid:  { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 24 },
  statCard:   { background: '#FFF', border: '1px solid #E8E8F0', borderRadius: 12, padding: 16, display: 'flex', gap: 14, alignItems: 'center' },
  statIcon:   { width: 44, height: 44, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  statVal:    { fontFamily: "'Syne',sans-serif", fontSize: 24, fontWeight: 800, color: '#1A1A2E', lineHeight: 1 },
  statLabel:  { fontSize: 12, color: '#4B4D6B', fontWeight: 600, marginTop: 2 },
  statSub:    { fontSize: 11, color: '#8B8DA0', marginTop: 2 },
  quickLinks: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 24 },
  quickCard:  { background: '#FFF', border: '1px solid #E8E8F0', borderRadius: 12, padding: 16, textDecoration: 'none', display: 'flex', flexDirection: 'column', gap: 4, position: 'relative', transition: 'all .15s', cursor: 'pointer' },
  quickIcon:  { fontSize: 22, marginBottom: 4 },
  quickLabel: { fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 13, color: '#1A1A2E' },
  quickDesc:  { fontSize: 11, color: '#8B8DA0', lineHeight: 1.4 },
  quickArrow: { position: 'absolute', top: 16, right: 16, fontSize: 14, color: '#8B8DA0' },
  weekCard:   { background: '#1A1A2E', borderRadius: 12, padding: '20px 24px' },
  weekTitle:  { fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 14, color: '#FFF', marginBottom: 16 },
  weekGrid:   { display: 'flex', gap: 32 },
  weekItem:   { textAlign: 'center' },
  weekNum:    { fontFamily: "'Syne',sans-serif", fontSize: 28, fontWeight: 800, color: '#F5A623' },
  weekLabel:  { fontSize: 11, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 2 },
};
