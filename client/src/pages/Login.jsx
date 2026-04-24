// REPLACE: client/src/pages/Login.jsx
// Fix: Added show/hide password toggle (eye button) on password field

import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const from      = location.state?.from?.pathname || '/';

  const [form, setForm]         = useState({ email: '', password: '' });
  const [errors, setErrors]     = useState({});
  const [loading, setLoading]   = useState(false);
  const [showPass, setShowPass] = useState(false);   // ← NEW

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.email)    e.email    = 'Email is required';
    if (!form.password) e.password = 'Password is required';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate(from, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      toast.error(msg);
      if (msg.toLowerCase().includes('password')) setErrors({ password: msg });
      else setErrors({ email: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={S.page}>

      {/* ── Left Panel ── */}
      <div style={S.left}>
        <div style={S.leftContent}>
          <div style={S.eyebrow}>✦ Campus Marketplace</div>
          <h1 style={S.leftTitle}>
            Your Campus.<br />
            <span style={{ color: '#F5A623' }}>Your Marketplace.</span>
          </h1>
          <p style={S.leftSub}>
            Join 840+ students already trading smarter. Save money,
            declutter, and support your campus community.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              'Verified student profiles only',
              'Safe in-campus meetups',
              'Secure payment options',
            ].map((item) => (
              <div key={item} style={S.feature}>
                <span style={{ color: '#F5A623' }}>✦</span> {item}
              </div>
            ))}
          </div>
        </div>
        <div style={{ ...S.ring, width: 300, height: 300, top: -60, right: -80 }} />
        <div style={{ ...S.ring, width: 200, height: 200, bottom: 60, left: -60 }} />
      </div>

      {/* ── Right Panel ── */}
      <div style={S.right}>
        <div style={S.form}>
          <h2 style={S.formTitle}>Welcome back</h2>
          <p style={S.formSub}>Sign in to your Campus Kart account</p>

          <form onSubmit={handleSubmit}>

            {/* Email */}
            <div className="form-group">
              <label className="form-label">College Email</label>
              <input
                className={`form-input ${errors.email ? 'error' : ''}`}
                type="email"
                placeholder="you@iitk.ac.in"
                value={form.email}
                onChange={set('email')}
                autoComplete="email"
              />
              {errors.email && <div className="form-error">{errors.email}</div>}
            </div>

            {/* Password with eye toggle */}
            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={S.passWrap}>
                <input
                  className={`form-input ${errors.password ? 'error' : ''}`}
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={set('password')}
                  autoComplete="current-password"
                  style={{ paddingRight: 44 }}
                />
                {/* ── Eye Button ── */}
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  style={S.eyeBtn}
                  title={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? (
                    /* Eye-off icon */
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                         stroke="#8B8DA0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                      <line x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                  ) : (
                    /* Eye icon */
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                         stroke="#8B8DA0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                  )}
                </button>
              </div>
              {errors.password && <div className="form-error">{errors.password}</div>}

              {/* Forgot password link */}
              <div style={{ textAlign: 'right', marginTop: 6 }}>
                <Link to="/forgot-password" style={S.forgot}>
                  Forgot password?
                </Link>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-amber btn-lg btn-full"
              disabled={loading}
              style={{ marginTop: 4 }}
            >
              {loading ? 'Signing in…' : 'Log In →'}
            </button>
          </form>

          <p style={S.switchText}>
            Don't have an account?{' '}
            <Link to="/register" style={S.switchLink}>Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

const S = {
  page:        { display: 'grid', gridTemplateColumns: '1fr 1fr', minHeight: '100vh' },
  left:        { background: '#1A1A2E', padding: 48, display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative', overflow: 'hidden' },
  leftContent: { position: 'relative', zIndex: 1 },
  eyebrow:     { fontSize: 11, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'rgba(255,255,255,0.35)', marginBottom: 16 },
  leftTitle:   { fontFamily: "'Syne',sans-serif", fontSize: 34, fontWeight: 800, color: '#FFF', lineHeight: 1.15, marginBottom: 16 },
  leftSub:     { color: 'rgba(255,255,255,0.55)', fontSize: 14, lineHeight: 1.7, marginBottom: 32, maxWidth: 380 },
  feature:     { display: 'flex', alignItems: 'center', gap: 10, color: 'rgba(255,255,255,0.6)', fontSize: 13 },
  ring:        { position: 'absolute', borderRadius: '50%', border: '1px solid rgba(245,166,35,0.1)', pointerEvents: 'none' },
  right:       { background: '#F8F8FC', padding: 48, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  form:        { width: '100%', maxWidth: 400 },
  formTitle:   { fontFamily: "'Syne',sans-serif", fontSize: 28, fontWeight: 800, color: '#1A1A2E', marginBottom: 6 },
  formSub:     { color: '#8B8DA0', fontSize: 14, marginBottom: 28 },

  // ── Eye button styles ──
  passWrap: {
    position: 'relative',
  },
  eyeBtn: {
    position: 'absolute',
    right: 12,
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#8B8DA0',
    lineHeight: 1,
  },

  forgot:     { fontSize: 12, color: '#E8940F', fontWeight: 600, textDecoration: 'none' },
  switchText: { textAlign: 'center', marginTop: 20, fontSize: 13, color: '#8B8DA0' },
  switchLink: { color: '#E8940F', fontWeight: 600, textDecoration: 'none' },
};
