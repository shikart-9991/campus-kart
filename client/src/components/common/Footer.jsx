// NEW FILE: client/src/components/common/Footer.jsx

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const CATEGORIES = [
  'Books & Notes', 'Electronics', 'Furniture',
  'Gaming', 'Vehicles', 'Lab Tools',
];

const QUICK_LINKS = [
  { label: 'Browse Listings', to: '/browse'  },
  { label: 'Sell / Rent',     to: '/sell'    },
  { label: 'Demand Board',    to: '/demands' },
  { label: 'My Profile',      to: '/profile' },
];

const SUPPORT_LINKS = [
  { label: 'How it Works',    to: '/browse'  },
  { label: 'Safety Tips',     to: '/browse'  },
  { label: 'Report an Issue', to: '/browse'  },
  { label: 'Contact Us',      to: '/browse'  },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const navigate    = useNavigate();

  return (
    <footer style={S.footer}>

      {/* ── Top Section ── */}
      <div style={S.top}>
        <div className="container">
          <div style={S.grid}>

            {/* Brand column */}
            <div style={S.brandCol}>
              <Link to="/" style={S.logo}>
                Campus<span style={{ color: '#F5A623' }}>Kart</span>
              </Link>
              <p style={S.tagline}>
                The student marketplace built for campus communities.
                Buy, sell and rent everything you need — right on campus.
              </p>
              <div style={S.stats}>
                {[
                  { num: '2,400+', label: 'Listings' },
                  { num: '840+',   label: 'Students'  },
                ].map(({ num, label }) => (
                  <div key={label} style={S.stat}>
                    <div style={S.statNum}>{num}</div>
                    <div style={S.statLabel}>{label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Categories column */}
            <div style={S.col}>
              <div style={S.colTitle}>Categories</div>
              <ul style={S.linkList}>
                {CATEGORIES.map((cat) => (
                  <li key={cat}>
                    <Link
                      to={`/browse?category=${encodeURIComponent(cat)}`}
                      style={S.footerLink}
                      onMouseEnter={(e) => (e.target.style.color = '#F5A623')}
                      onMouseLeave={(e) => (e.target.style.color = 'rgba(255,255,255,0.5)')}
                    >
                      {cat}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Quick Links column */}
            <div style={S.col}>
              <div style={S.colTitle}>Quick Links</div>
              <ul style={S.linkList}>
                {QUICK_LINKS.map(({ label, to }) => (
                  <li key={label}>
                    <Link
                      to={to}
                      style={S.footerLink}
                      onMouseEnter={(e) => (e.target.style.color = '#F5A623')}
                      onMouseLeave={(e) => (e.target.style.color = 'rgba(255,255,255,0.5)')}
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Support column */}
            <div style={S.col}>
              <div style={S.colTitle}>Support</div>
              <ul style={S.linkList}>
                {SUPPORT_LINKS.map(({ label, to }) => (
                  <li key={label}>
                    <Link
                      to={to}
                      style={S.footerLink}
                      onMouseEnter={(e) => (e.target.style.color = '#F5A623')}
                      onMouseLeave={(e) => (e.target.style.color = 'rgba(255,255,255,0.5)')}
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <div style={S.ctaBox}>
                <div style={S.ctaText}>Ready to sell something?</div>
                <button
                  className="btn btn-amber btn-sm"
                  onClick={() => navigate('/sell')}
                  style={{ marginTop: 10, width: '100%', justifyContent: 'center' }}
                >
                  Create a Listing →
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ── Divider ── */}
      <div style={S.divider} />

      {/* ── Bottom bar ── */}
      <div style={S.bottom}>
        <div className="container">
          <div style={S.bottomInner}>
            <p style={S.copy}>
              © {currentYear} Campus Kart. All rights reserved.
            </p>

            <div style={S.badges}>
              <span style={S.badge}>🔒 Secure Transactions</span>
              <span style={S.badge}>🎓 Students Only</span>
              <span style={S.badge}>📍 Campus-Based</span>
            </div>

            <div style={S.bottomLinks}>
              {['Privacy Policy', 'Terms of Use'].map((label) => (
                <Link
                  key={label}
                  to="/"
                  style={S.bottomLink}
                  onMouseEnter={(e) => (e.target.style.color = '#F5A623')}
                  onMouseLeave={(e) => (e.target.style.color = 'rgba(255,255,255,0.35)')}
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

    </footer>
  );
}

const S = {
  footer: {
    background: '#1A1A2E',
    borderTop: '1px solid rgba(255,255,255,0.07)',
    marginTop: 'auto',
  },
  top: {
    padding: '52px 0 40px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr 1fr 1fr',
    gap: 40,
  },

  // Brand
  brandCol: {},
  logo: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: 22,
    color: '#FFFFFF',
    textDecoration: 'none',
    letterSpacing: '-0.3px',
    display: 'inline-block',
    marginBottom: 14,
  },
  tagline: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.45)',
    lineHeight: 1.75,
    maxWidth: 280,
    margin: '0 0 20px',
  },
  stats: {
    display: 'flex',
    gap: 24,
  },
  stat: { textAlign: 'left' },
  statNum: {
    fontFamily: "'Syne', sans-serif",
    fontSize: 18,
    fontWeight: 700,
    color: '#F5A623',
  },
  statLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.35)',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },

  // Columns
  col: {},
  colTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize: 12,
    fontWeight: 700,
    color: '#FFFFFF',
    textTransform: 'uppercase',
    letterSpacing: '1.2px',
    marginBottom: 16,
  },
  linkList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },
  footerLink: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
    textDecoration: 'none',
    transition: 'color .15s',
    cursor: 'pointer',
  },

  // CTA box
  ctaBox: {
    marginTop: 24,
    background: 'rgba(245,166,35,0.08)',
    border: '1px solid rgba(245,166,35,0.2)',
    borderRadius: 10,
    padding: '14px 16px',
  },
  ctaText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    fontWeight: 500,
  },

  // Divider
  divider: {
    borderTop: '1px solid rgba(255,255,255,0.07)',
  },

  // Bottom bar
  bottom: {
    padding: '16px 0',
  },
  bottomInner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    flexWrap: 'wrap',
  },
  copy: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.3)',
    margin: 0,
  },
  badges: {
    display: 'flex',
    gap: 10,
    flexWrap: 'wrap',
  },
  badge: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.4)',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.08)',
    padding: '3px 10px',
    borderRadius: 20,
    fontWeight: 500,
  },
  bottomLinks: {
    display: 'flex',
    gap: 16,
  },
  bottomLink: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.35)',
    textDecoration: 'none',
    transition: 'color .15s',
    cursor: 'pointer',
  },
};
