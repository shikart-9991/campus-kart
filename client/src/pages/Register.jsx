import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { COLLEGES } from '../utils/constants';
import toast from 'react-hot-toast';

// ── Field component OUTSIDE Register — yahi fix hai ──────────
// Pehle yeh Register ke andar tha, isliye har keystroke pe
// React ise unmount/remount karta tha aur focus chala jaata tha.
function Field({ id, label, type = 'text', placeholder, autoComplete, value, error, onChange }) {
  return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <input
        className={`form-input ${error ? 'error' : ''}`}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
      />
      {error && <div className="form-error">{error}</div>}
    </div>
  );
}
// ─────────────────────────────────────────────────────────────

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '',
    college: '', password: '', confirm: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    if (errors[field]) setErrors((er) => ({ ...er, [field]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = 'First name required';
    if (!form.lastName.trim())  e.lastName  = 'Last name required';
    if (!form.email)            e.email     = 'Email required';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.college)          e.college   = 'Select your college';
    if (!form.password)         e.password  = 'Password required';
    else if (form.password.length < 6) e.password = 'Minimum 6 characters';
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await register({
        firstName: form.firstName,
        lastName:  form.lastName,
        email:     form.email,
        college:   form.college,
        password:  form.password,
      });
      toast.success('Account created! Welcome to Campus Kart 🎉');
      navigate('/');
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed';
      toast.error(msg);
      if (msg.toLowerCase().includes('email')) {
        setErrors({ email: msg });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>

      {/* Left panel */}
      <div style={styles.left}>
        <div style={styles.leftContent}>
          <div style={styles.eyebrow}>✦ Campus Marketplace</div>
          <h1 style={styles.leftTitle}>
            Trade Smarter<br />
            <span style={{ color: '#F5A623' }}>On Campus</span>
          </h1>
          <p style={styles.leftSub}>
            Create your free account and start buying, selling, and renting
            with students at your university in minutes.
          </p>
          <div style={styles.statsRow}>
            {[
              { num: '2,400+', label: 'Listings'    },
              { num: '840+',   label: 'Students'    },
              { num: '₹0',     label: 'Sign-up cost'},
            ].map(({ num, label }) => (
              <div key={label} style={styles.stat}>
                <div style={styles.statNum}>{num}</div>
                <div style={styles.statLabel}>{label}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ ...styles.ring, width: 260, height: 260, top: -50, right: -70 }} />
        <div style={{ ...styles.ring, width: 180, height: 180, bottom: 80, left: -50 }} />
      </div>

      {/* Right panel */}
      <div style={styles.right}>
        <div style={styles.form}>
          <h2 style={styles.formTitle}>Create Account</h2>
          <p style={styles.formSub}>Join the Campus Kart community</p>

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Field
                id="firstName" label="First Name" placeholder="Rahul"
                autoComplete="given-name"
                value={form.firstName} error={errors.firstName} onChange={set('firstName')}
              />
              <Field
                id="lastName" label="Last Name" placeholder="Kumar"
                autoComplete="family-name"
                value={form.lastName} error={errors.lastName} onChange={set('lastName')}
              />
            </div>

            <Field
              id="email" label="College Email" type="email"
              placeholder="you@iitk.ac.in" autoComplete="email"
              value={form.email} error={errors.email} onChange={set('email')}
            />

            <div className="form-group">
              <label className="form-label">College / University</label>
              <select
                className={`form-input ${errors.college ? 'error' : ''}`}
                value={form.college}
                onChange={set('college')}
              >
                <option value="">Select your college…</option>
                {COLLEGES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              {errors.college && <div className="form-error">{errors.college}</div>}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Field
                id="password" label="Password" type="password"
                placeholder="Min. 6 characters" autoComplete="new-password"
                value={form.password} error={errors.password} onChange={set('password')}
              />
              <Field
                id="confirm" label="Confirm" type="password"
                placeholder="Repeat password" autoComplete="new-password"
                value={form.confirm} error={errors.confirm} onChange={set('confirm')}
              />
            </div>

            <button
              type="submit"
              className="btn btn-amber btn-lg btn-full"
              disabled={loading}
              style={{ marginTop: 8 }}
            >
              {loading ? 'Creating account…' : 'Create Account →'}
            </button>
          </form>

          <p style={styles.switchText}>
            Already a member?{' '}
            <Link to="/login" style={styles.switchLink}>Log In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { display: 'grid', gridTemplateColumns: '1fr 1fr', minHeight: '100vh' },
  left: { background: '#1A1A2E', padding: 48, display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative', overflow: 'hidden' },
  leftContent: { position: 'relative', zIndex: 1 },
  eyebrow: { fontSize: 11, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'rgba(255,255,255,0.35)', marginBottom: 16 },
  leftTitle: { fontFamily: "'Syne', sans-serif", fontSize: 34, fontWeight: 800, color: '#FFFFFF', lineHeight: 1.15, marginBottom: 16 },
  leftSub: { color: 'rgba(255,255,255,0.55)', fontSize: 14, lineHeight: 1.7, marginBottom: 32, maxWidth: 380 },
  statsRow: { display: 'flex', gap: 28 },
  stat: { textAlign: 'center' },
  statNum: { fontFamily: "'Syne', sans-serif", fontSize: 22, fontWeight: 700, color: '#F5A623' },
  statLabel: { fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.5px' },
  ring: { position: 'absolute', borderRadius: '50%', border: '1px solid rgba(245,166,35,0.1)', pointerEvents: 'none' },
  right: { background: '#F8F8FC', padding: '40px 48px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflowY: 'auto' },
  form: { width: '100%', maxWidth: 440 },
  formTitle: { fontFamily: "'Syne', sans-serif", fontSize: 28, fontWeight: 800, color: '#1A1A2E', marginBottom: 6 },
  formSub: { color: '#8B8DA0', fontSize: 14, marginBottom: 24 },
  switchText: { textAlign: 'center', marginTop: 20, fontSize: 13, color: '#8B8DA0' },
  switchLink: { color: '#E8940F', fontWeight: 600, textDecoration: 'none' },
};
