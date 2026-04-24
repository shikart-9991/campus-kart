import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useListings } from '../hooks/useData';
import ListingGrid from '../components/listings/ListingGrid';
import CategoryGrid from '../components/common/CategoryGrid';
import { CATEGORIES } from '../utils/constants';
import api from '../utils/api';

function useHomeStats() {
  const [stats, setStats] = useState({ listings: 0 });
  useEffect(() => {
    api.get('/listings', { params: { limit: 1 } })
      .then(({ data }) => setStats({ listings: data.total }))
      .catch(() => {});
  }, []);
  return stats;
}

const SLOGANS = [
  { line1: 'Everything You Need,',       line2: 'Right on Campus'          },
  { line1: 'Buy Smart,',                 line2: 'Save More'                },
  { line1: 'Your Campus,',               line2: 'Your Marketplace'         },
  { line1: 'Trade with',                 line2: 'Fellow Students'          },
  { line1: 'Declutter Today,',           line2: 'Earn Tomorrow'            },
  { line1: 'Rent, Sell &',               line2: 'Discover on Campus'       },
];

function useSloganRotation(interval = 3500) {
  const [index, setIndex]     = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIndex((i) => (i + 1) % SLOGANS.length);
        setVisible(true);
      }, 400); // fade out duration
    }, interval);
    return () => clearInterval(timer);
  }, [interval]);

  return { slogan: SLOGANS[index], visible };
}

export default function Home() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const stats = useHomeStats();
  const [query, setQuery] = useState('');
  const [heroCategory, setHeroCategory] = useState('');
  const { slogan, visible } = useSloganRotation();
  const { listings, loading } = useListings({ limit: 6, sort: '-createdAt' });

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query)        params.set('search', query);
    if (heroCategory) params.set('category', heroCategory);
    navigate('/browse?' + params.toString());
  };

  return (
    <div className="page" style={{ background: '#F8F8FC' }}>

      <section style={S.hero}>
        <div style={S.heroBg} />
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <div style={S.eyebrow}>✦ Campus Marketplace</div>
          <h1 style={{ ...S.heroTitle, opacity: visible ? 1 : 0, transition: 'opacity 0.4s ease' }}>
            {slogan.line1}<br />
            <span style={{ color: '#F5A623' }}>{slogan.line2}</span>
          </h1>
          <p style={S.heroSub}>
            Buy, sell, and rent textbooks, gadgets, furniture &amp; more within your university community.
          </p>
          <form onSubmit={handleSearch} style={S.searchBar}>
            <span style={S.searchIcon}>🔍</span>
            <input
              style={S.searchInput}
              placeholder="Search — e.g. MacBook, GATE Notes, Cycle…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              style={S.searchSelect}
              value={heroCategory}
              onChange={(e) => setHeroCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {CATEGORIES.map(({ label }) => (
                <option key={label} value={label}>{label}</option>
              ))}
            </select>
            <button type="submit" className="btn btn-amber" style={{ borderRadius: '0 10px 10px 0', padding: '0 22px', height: '100%' }}>
              Search
            </button>
          </form>
          <div style={S.chips}>
            {['Books & Notes','Electronics','Furniture','Gaming','Vehicles','Lab Tools'].map((cat) => (
              <button
                key={cat}
                className="chip chip-nav"
                onClick={() => navigate('/browse?category=' + encodeURIComponent(cat))}
              >
                {CATEGORIES.find((c) => c.label === cat)?.icon} {cat}
              </button>
            ))}
          </div>
        </div>
        <div style={S.statsBar}>
          {[
            { num: stats.listings + '+', label: 'Active Listings' },
            { num: '840+',               label: 'Students Joined'    },
            { num: '98%',                label: 'Safe Transactions'  },
            { num: '< 12 Hrs',           label: 'Avg Response'       },
          ].map(({ num, label }) => (
            <div key={label} style={S.statItem}>
              <div style={S.statNum}>{num}</div>
              <div style={S.statLabel}>{label}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="container">

        <section className="section">
          <div className="sec-head">
            <h2 className="sec-title">Shop by Category</h2>
            <Link to="/browse" className="sec-link">View all →</Link>
          </div>
          <CategoryGrid />
        </section>

        <section className="section" style={{ paddingTop: 0 }}>
          <div className="sec-head">
            <h2 className="sec-title">Fresh Listings</h2>
            <Link to="/browse" className="sec-link">See all →</Link>
          </div>
          <ListingGrid
            listings={listings}
            loading={loading}
            cols={3}
            skeletonCount={6}
            emptyTitle="No listings yet"
            emptyMsg="Be the first to post something!"
          />
        </section>

        <section className="section" style={{ paddingTop: 0, paddingBottom: 56 }}>
          <div style={S.ctaBanner}>
            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={S.ctaEyebrow}>📋 Demand Board</div>
              <h3 style={S.ctaTitle}>Can't find what you need?</h3>
              <p style={S.ctaSub}>
                Post a demand and let sellers come to you. Get notified when someone lists what you're looking for.
              </p>
            </div>
            <Link
              to={isAuthenticated ? '/demands' : '/register'}
              className="btn btn-amber"
              style={{ padding: '12px 28px', fontSize: 14, flexShrink: 0, position: 'relative', zIndex: 1 }}
            >
              Post a Demand →
            </Link>
            <div style={{ ...S.ctaRing, width: 180, height: 180, right: -50, top: -50 }} />
            <div style={{ ...S.ctaRing, width: 120, height: 120, right: 80, bottom: -60 }} />
          </div>
        </section>

      </div>
    </div>
  );
}

const S = {
  hero: { background: '#1A1A2E', padding: '56px 24px 0', position: 'relative', overflow: 'hidden' },
  heroBg: { position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 65% 80% at 50% -5%,rgba(245,166,35,0.11),transparent)', pointerEvents: 'none' },
  eyebrow: { display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(245,166,35,0.12)', border: '1px solid rgba(245,166,35,0.25)', color: '#FFC85A', padding: '4px 14px', borderRadius: 20, fontSize: 11, fontWeight: 600, letterSpacing: '0.4px', textTransform: 'uppercase', marginBottom: 20 },
  heroTitle: { fontFamily: "'Syne',sans-serif", fontSize: 'clamp(26px,5vw,44px)', fontWeight: 800, color: '#FFF', lineHeight: 1.15, letterSpacing: '-0.5px', marginBottom: 14 },
  heroSub: { color: 'rgba(255,255,255,0.58)', fontSize: 16, maxWidth: 480, margin: '0 auto 32px', lineHeight: 1.6 },
  searchBar: { display: 'flex', alignItems: 'center', background: '#FFF', borderRadius: 10, maxWidth: 600, margin: '0 auto 24px', height: 50, overflow: 'hidden', boxShadow: '0 4px 24px rgba(0,0,0,0.18)' },
  searchIcon: { padding: '0 12px 0 16px', fontSize: 16, color: '#8B8DA0', flexShrink: 0 },
  searchInput: { flex: 1, border: 'none', outline: 'none', fontSize: 14, color: '#1A1A2E', fontFamily: "'DM Sans',sans-serif", background: 'transparent', minWidth: 0 },
  searchSelect: { border: 'none', borderLeft: '1px solid #E8E8F0', outline: 'none', padding: '0 12px', height: '100%', fontSize: 12, color: '#4B4D6B', fontFamily: "'DM Sans',sans-serif", background: '#F8F8FC', cursor: 'pointer', flexShrink: 0 },
  chips: { display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 4 },
  statsBar: { background: 'rgba(255,255,255,0.04)', borderTop: '1px solid rgba(255,255,255,0.07)', marginTop: 32, padding: '16px 24px', display: 'flex', gap: 32, justifyContent: 'center', flexWrap: 'wrap' },
  statItem: { textAlign: 'center' },
  statNum: { fontFamily: "'Syne',sans-serif", fontSize: 20, fontWeight: 700, color: '#F5A623' },
  statLabel: { fontSize: 11, color: 'rgba(255,255,255,0.42)', textTransform: 'uppercase', letterSpacing: '0.5px' },
  ctaBanner: { background: '#1A1A2E', borderRadius: 16, padding: '28px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, position: 'relative', overflow: 'hidden' },
  ctaEyebrow: { fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 8 },
  ctaTitle: { fontFamily: "'Syne',sans-serif", fontSize: 22, fontWeight: 700, color: '#FFF', marginBottom: 6 },
  ctaSub: { color: 'rgba(255,255,255,0.52)', fontSize: 14, maxWidth: 440, lineHeight: 1.6 },
  ctaRing: { position: 'absolute', borderRadius: '50%', border: '1px solid rgba(245,166,35,0.12)', pointerEvents: 'none' },
};
