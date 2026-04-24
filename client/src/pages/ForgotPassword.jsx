// NEW FILE: client/src/pages/ForgotPassword.jsx

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';

const STEPS = { EMAIL: 0, OTP: 1, RESET: 2, DONE: 3 };

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep]         = useState(STEPS.EMAIL);
  const [email, setEmail]       = useState('');
  const [otp, setOtp]           = useState('');
  const [newPass, setNewPass]   = useState('');
  const [confirm, setConfirm]   = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConf, setShowConf] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  const clearError = () => setError('');

  // Step 1 — Send OTP
  const handleSendOtp = async (e) => {
    e.preventDefault();
    clearError();
    if (!email) { setError('Please enter your email address'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      toast.success(data.message || 'OTP sent! Check your inbox.');
      setStep(STEPS.OTP);
    } catch (err) {
      const msg = err.response?.data?.message || 'Something went wrong. Please try again.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Step 2 — Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    clearError();
    if (otp.length !== 6) { setError('Please enter the 6-digit OTP'); return; }
    setLoading(true);
    try {
      await api.post('/auth/verify-otp', { email, otp });
      toast.success('OTP verified successfully.');
      setStep(STEPS.RESET);
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid OTP. Please try again.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Step 3 — Reset Password
  const handleReset = async (e) => {
    e.preventDefault();
    clearError();
    if (!newPass)            { setError('Please enter a new password'); return; }
    if (newPass.length < 6)  { setError('Password must be at least 6 characters'); return; }
    if (newPass !== confirm)  { setError('Passwords do not match'); return; }
    setLoading(true);
    try {
      await api.post('/auth/reset-password', {
        email, newPassword: newPass, confirmPassword: confirm,
      });
      toast.success('Password reset successfully!');
      setStep(STEPS.DONE);
    } catch (err) {
      const msg = err.response?.data?.message || 'Reset failed. Please try again.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Password strength
  const strength = !newPass ? 0
    : newPass.length >= 10 && /[A-Z]/.test(newPass) && /[0-9]/.test(newPass) ? 3
    : newPass.length >= 8 ? 2
    : newPass.length >= 6 ? 1 : 0;
  const strengthLabel = ['', 'Weak', 'Good', 'Strong'][strength];
  const strengthColor = ['', '#EF4444', '#F5A623', '#22C55E'][strength];

  const STEP_LABELS = [
    { label: 'Verify Email',      desc: 'Enter your registered email'      },
    { label: 'Enter OTP',         desc: 'Check your inbox for the code'    },
    { label: 'Set New Password',  desc: 'Choose a strong new password'     },
  ];

  return (
    <div style={S.page}>

      {/* ── Left Panel ── */}
      <div style={S.left}>
        <div style={S.leftInner}>
          <Link to="/" style={S.logo}>
            Campus<span style={{ color: '#F5A623' }}>Kart</span>
          </Link>
          <div style={{ marginTop: 48 }}>
            <h1 style={S.leftTitle}>
              Reset Your<br />
              <span style={{ color: '#F5A623' }}>Password</span>
            </h1>
            <p style={S.leftSub}>
              Enter your registered email address. We'll send a one-time
              password to verify your identity.
            </p>
          </div>
          <div style={S.stepsList}>
            {STEP_LABELS.map(({ label, desc }, i) => {
              const done    = step > i;
              const current = step === i;
              return (
                <div key={i} style={S.stepRow}>
                  <div style={{
                    ...S.stepCircle,
                    ...(done ? S.stepDone : current ? S.stepCurrent : {}),
                  }}>
                    {done ? '✓' : i + 1}
                  </div>
                  <div>
                    <div style={{ ...S.stepTitle, ...(current ? { color: '#FFF' } : {}) }}>
                      {label}
                    </div>
                    <div style={S.stepDesc}>{desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div style={{ ...S.ring, width: 280, height: 280, top: -60, right: -80 }} />
        <div style={{ ...S.ring, width: 200, height: 200, bottom: 60, left: -60 }} />
      </div>

      {/* ── Right Panel ── */}
      <div style={S.right}>
        <div style={S.card}>

          {/* Step 1 — Email */}
          {step === STEPS.EMAIL && (
            <>
              <div style={S.cardHead}>
                <div style={S.stepTag}>Step 1 of 3</div>
                <h2 style={S.cardTitle}>Verify Your Email</h2>
                <p style={S.cardSub}>
                  Enter the email address associated with your Campus Kart account.
                </p>
              </div>
              <form onSubmit={handleSendOtp}>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    className={`form-input ${error ? 'error' : ''}`}
                    type="email"
                    placeholder="you@college.ac.in"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); clearError(); }}
                    autoFocus
                    autoComplete="email"
                  />
                  {error && <div className="form-error">{error}</div>}
                </div>
                <button
                  type="submit"
                  className="btn btn-amber btn-lg btn-full"
                  disabled={loading}
                  style={{ justifyContent: 'center', marginTop: 4 }}
                >
                  {loading ? <><span style={S.spinner} /> Sending OTP…</> : 'Send OTP →'}
                </button>
              </form>
            </>
          )}

          {/* Step 2 — OTP */}
          {step === STEPS.OTP && (
            <>
              <div style={S.cardHead}>
                <div style={S.stepTag}>Step 2 of 3</div>
                <h2 style={S.cardTitle}>Enter OTP</h2>
                <p style={S.cardSub}>
                  A 6-digit code has been sent to <strong>{email}</strong>.
                  Check your inbox and spam folder.
                </p>
              </div>

              <div style={S.infoBanner}>
                <span style={{ fontSize: 18, flexShrink: 0 }}>📧</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: '#1e40af' }}>
                    OTP sent to your email
                  </div>
                  <div style={{ fontSize: 12, color: '#4B4D6B', marginTop: 2 }}>
                    Valid for 10 minutes. Do not share this code with anyone.
                  </div>
                </div>
              </div>

              <form onSubmit={handleVerifyOtp}>
                <div className="form-group">
                  <label className="form-label">6-Digit OTP</label>
                  <input
                    className={`form-input ${error ? 'error' : ''}`}
                    type="text"
                    inputMode="numeric"
                    placeholder="• • • • • •"
                    value={otp}
                    onChange={(e) => {
                      setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                      clearError();
                    }}
                    maxLength={6}
                    autoFocus
                    style={{
                      fontSize: 28, fontWeight: 800,
                      letterSpacing: 14, textAlign: 'center',
                      fontFamily: 'monospace',
                    }}
                  />
                  {/* Progress dots */}
                  <div style={S.dots}>
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} style={{
                        ...S.dot,
                        background: i < otp.length ? '#F5A623' : '#E8E8F0',
                      }} />
                    ))}
                  </div>
                  {error && (
                    <div className="form-error" style={{ textAlign: 'center', marginTop: 6 }}>
                      {error}
                    </div>
                  )}
                </div>
                <button
                  type="submit"
                  className="btn btn-amber btn-lg btn-full"
                  disabled={loading || otp.length !== 6}
                  style={{ justifyContent: 'center', marginTop: 4 }}
                >
                  {loading ? <><span style={S.spinner} /> Verifying…</> : 'Verify OTP →'}
                </button>
              </form>

              <div style={S.resendRow}>
                <span style={{ fontSize: 13, color: '#8B8DA0' }}>
                  Didn't receive the email?
                </span>
                <button
                  style={S.resendBtn}
                  onClick={() => { setStep(STEPS.EMAIL); setOtp(''); clearError(); }}
                >
                  Resend OTP
                </button>
              </div>
            </>
          )}

          {/* Step 3 — New Password */}
          {step === STEPS.RESET && (
            <>
              <div style={S.cardHead}>
                <div style={S.stepTag}>Step 3 of 3</div>
                <h2 style={S.cardTitle}>Set New Password</h2>
                <p style={S.cardSub}>Choose a strong password for your account.</p>
              </div>
              <form onSubmit={handleReset}>
                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <div style={S.passWrap}>
                    <input
                      className="form-input"
                      type={showPass ? 'text' : 'password'}
                      placeholder="Minimum 6 characters"
                      value={newPass}
                      onChange={(e) => { setNewPass(e.target.value); clearError(); }}
                      autoFocus
                      autoComplete="new-password"
                      style={{ paddingRight: 42 }}
                    />
                    <button
                      type="button" style={S.eyeBtn}
                      onClick={() => setShowPass((v) => !v)}
                    >
                      {showPass ? '🙈' : '👁️'}
                    </button>
                  </div>
                  {newPass.length > 0 && (
                    <div style={S.strengthRow}>
                      <div style={S.strengthTrack}>
                        {[1, 2, 3].map((n) => (
                          <div key={n} style={{
                            ...S.strengthSeg,
                            background: strength >= n ? strengthColor : '#E8E8F0',
                          }} />
                        ))}
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 600, color: strengthColor }}>
                        {strengthLabel}
                      </span>
                    </div>
                  )}
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm Password</label>
                  <div style={S.passWrap}>
                    <input
                      className={`form-input ${error ? 'error' : ''}`}
                      type={showConf ? 'text' : 'password'}
                      placeholder="Re-enter new password"
                      value={confirm}
                      onChange={(e) => { setConfirm(e.target.value); clearError(); }}
                      autoComplete="new-password"
                      style={{ paddingRight: 42 }}
                    />
                    <button
                      type="button" style={S.eyeBtn}
                      onClick={() => setShowConf((v) => !v)}
                    >
                      {showConf ? '🙈' : '👁️'}
                    </button>
                  </div>
                  {confirm.length > 0 && (
                    <div style={{
                      fontSize: 12, marginTop: 4, fontWeight: 600,
                      color: newPass === confirm ? '#22C55E' : '#EF4444',
                    }}>
                      {newPass === confirm ? '✓ Passwords match' : '✕ Passwords do not match'}
                    </div>
                  )}
                  {error && <div className="form-error">{error}</div>}
                </div>
                <button
                  type="submit"
                  className="btn btn-amber btn-lg btn-full"
                  disabled={loading}
                  style={{ justifyContent: 'center', marginTop: 4 }}
                >
                  {loading
                    ? <><span style={S.spinner} /> Resetting…</>
                    : 'Reset Password →'}
                </button>
              </form>
            </>
          )}

          {/* Done */}
          {step === STEPS.DONE && (
            <div style={{ textAlign: 'center', padding: '16px 0' }}>
              <div style={{ fontSize: 56, marginBottom: 16 }}>✅</div>
              <h2 style={{ ...S.cardTitle, textAlign: 'center', marginBottom: 8 }}>
                Password Reset Successfully
              </h2>
              <p style={{ ...S.cardSub, textAlign: 'center', marginBottom: 28 }}>
                Your password has been updated. You can now log in with your new password.
              </p>
              <button
                className="btn btn-amber btn-lg btn-full"
                style={{ justifyContent: 'center' }}
                onClick={() => navigate('/login')}
              >
                Back to Login →
              </button>
            </div>
          )}

          {step !== STEPS.DONE && (
            <p style={S.backRow}>
              Remember your password?{' '}
              <Link to="/login" style={S.backLink}>Sign In</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

const S = {
  page:         { display: 'grid', gridTemplateColumns: '1fr 1fr', minHeight: '100vh' },
  left:         { background: '#1A1A2E', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center' },
  leftInner:    { padding: '48px 52px', position: 'relative', zIndex: 1, width: '100%' },
  logo:         { fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 20, color: '#FFF', textDecoration: 'none' },
  leftTitle:    { fontFamily: "'Syne',sans-serif", fontSize: 38, fontWeight: 800, color: '#FFF', lineHeight: 1.1, marginBottom: 16 },
  leftSub:      { color: 'rgba(255,255,255,0.5)', fontSize: 14, lineHeight: 1.75, maxWidth: 360, marginBottom: 40 },
  stepsList:    { display: 'flex', flexDirection: 'column', gap: 20 },
  stepRow:      { display: 'flex', alignItems: 'center', gap: 14 },
  stepCircle:   { width: 32, height: 32, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,0.3)', flexShrink: 0, transition: 'all .2s' },
  stepCurrent:  { borderColor: '#F5A623', background: '#F5A623', color: '#1A1A2E' },
  stepDone:     { borderColor: '#22C55E', background: '#22C55E', color: '#FFF' },
  stepTitle:    { fontSize: 14, fontWeight: 600, color: 'rgba(255,255,255,0.4)', marginBottom: 2 },
  stepDesc:     { fontSize: 12, color: 'rgba(255,255,255,0.25)' },
  ring:         { position: 'absolute', borderRadius: '50%', border: '1px solid rgba(245,166,35,0.08)', pointerEvents: 'none' },
  right:        { background: '#F8F8FC', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 48px', overflowY: 'auto' },
  card:         { background: '#FFF', border: '1px solid #E8E8F0', borderRadius: 16, padding: '32px', width: '100%', maxWidth: 420, boxShadow: '0 2px 12px rgba(26,26,46,0.06)' },
  cardHead:     { marginBottom: 24 },
  stepTag:      { display: 'inline-block', background: 'rgba(245,166,35,0.1)', color: '#92400e', fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.5px' },
  cardTitle:    { fontFamily: "'Syne',sans-serif", fontSize: 22, fontWeight: 800, color: '#1A1A2E', marginBottom: 6 },
  cardSub:      { fontSize: 13, color: '#8B8DA0', lineHeight: 1.6, margin: 0 },
  infoBanner:   { display: 'flex', gap: 12, alignItems: 'flex-start', background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 10, padding: '12px 14px', marginBottom: 20 },
  dots:         { display: 'flex', gap: 8, justifyContent: 'center', marginTop: 10 },
  dot:          { width: 10, height: 10, borderRadius: '50%', transition: 'background .15s' },
  resendRow:    { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 14 },
  resendBtn:    { fontSize: 13, fontWeight: 600, color: '#E8940F', background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: "'DM Sans',sans-serif" },
  passWrap:     { position: 'relative' },
  eyeBtn:       { position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, padding: 0 },
  strengthRow:  { display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 },
  strengthTrack:{ display: 'flex', gap: 4, flex: 1 },
  strengthSeg:  { flex: 1, height: 4, borderRadius: 2, transition: 'background .3s' },
  spinner:      { display: 'inline-block', width: 14, height: 14, border: '2px solid rgba(26,26,46,0.2)', borderTopColor: '#1A1A2E', borderRadius: '50%', animation: 'spin .7s linear infinite', marginRight: 6, flexShrink: 0 },
  backRow:      { textAlign: 'center', marginTop: 20, fontSize: 13, color: '#8B8DA0' },
  backLink:     { color: '#E8940F', fontWeight: 600, textDecoration: 'none' },
};
