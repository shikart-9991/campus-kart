import React from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, loading, user } = useAuth();

  if (loading) {
    return (
      <div className="loading-page">
        <div className="spinner" />
        <p style={{ marginTop: 12, fontSize: 13, color: '#8B8DA0' }}>Checking permissions…</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: { pathname: '/admin' } }} replace />;
  }

  if (!isAdmin) {
    return (
      <div style={S.page}>
        <div style={S.box}>
          <div style={S.icon}>🔒</div>
          <h2 style={S.title}>Admin Access Required</h2>
          <p style={S.msg}>
            Your account <strong>{user?.email}</strong> does not have admin privileges.
          </p>
          <div style={S.hint}>
            <div style={S.hintTitle}>How to become admin</div>
            <p style={S.hintText}>
              Run this in your MongoDB shell or MongoDB Compass:
            </p>
            <code style={S.code}>
              {`db.users.updateOne(\n  { email: "${user?.email}" },\n  { $set: { role: "admin" } }\n)`}
            </code>
            <p style={S.hintText} style={{ marginTop: 10 }}>
              Then <strong>log out and log back in</strong> for the change to take effect.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 20 }}>
            <Link to="/" className="btn btn-navy">← Go Home</Link>
            <Link to="/login" className="btn btn-outline"
              onClick={() => { localStorage.removeItem('ck_token'); localStorage.removeItem('ck_user'); }}>
              Log Out & Back In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}

const S = {
  page: {
    minHeight: '100vh', background: '#F8F8FC',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 24,
  },
  box: {
    background: '#FFF', border: '1px solid #E8E8F0',
    borderRadius: 16, padding: '36px 32px',
    maxWidth: 480, width: '100%', textAlign: 'center',
  },
  icon:  { fontSize: 48, marginBottom: 16 },
  title: { fontFamily: "'Syne',sans-serif", fontSize: 22, fontWeight: 800, color: '#1A1A2E', marginBottom: 10 },
  msg:   { fontSize: 14, color: '#4B4D6B', marginBottom: 20, lineHeight: 1.6 },
  hint: {
    background: '#F8F8FC', border: '1px solid #E8E8F0',
    borderRadius: 10, padding: 16, textAlign: 'left', marginBottom: 4,
  },
  hintTitle: { fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 13, color: '#1A1A2E', marginBottom: 8 },
  hintText:  { fontSize: 12, color: '#4B4D6B', marginBottom: 8, lineHeight: 1.5 },
  code: {
    display: 'block', background: '#1A1A2E', color: '#F5A623',
    padding: '10px 14px', borderRadius: 8, fontSize: 12,
    fontFamily: 'monospace', lineHeight: 1.7, whiteSpace: 'pre',
    overflowX: 'auto',
  },
};
