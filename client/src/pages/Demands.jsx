import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import DemandCard from '../components/demands/DemandCard';
import PostDemandModal from '../components/demands/PostDemandModal';
import Pagination from '../components/common/Pagination';
import { CATEGORIES } from '../utils/constants';
import api from '../utils/api';
import toast from 'react-hot-toast';

const STATUS_TABS = [
  { value: 'open',      label: '● Open'      },
  { value: 'fulfilled', label: '✓ Fulfilled' },
  { value: 'closed',    label: '✕ Closed'   },
];

export default function Demands() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [demands, setDemands]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [meta, setMeta]           = useState({ total: 0, totalPages: 1, currentPage: 1 });
  const [status, setStatus]       = useState('open');
  const [category, setCategory]   = useState('');
  const [page, setPage]           = useState(1);
  const [showModal, setShowModal] = useState(false);

  const fetchDemands = useCallback(async () => {
    setLoading(true);
    try {
      const params = { status, page, limit: 10 };
      if (category) params.category = category;
      const { data } = await api.get('/demands', { params });
      setDemands(data.demands);
      setMeta({ total: data.total, totalPages: Math.ceil(data.total / 10), currentPage: page });
    } catch {
      toast.error('Failed to load demands');
    } finally {
      setLoading(false);
    }
  }, [status, category, page]);

  useEffect(() => { fetchDemands(); }, [fetchDemands]);

  const handlePostClick = () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    setShowModal(true);
  };

  const handleCreated = (newDemand) => {
    // Prepend to list if viewing 'open'
    if (status === 'open') {
      setDemands((d) => [newDemand, ...d]);
      setMeta((m) => ({ ...m, total: m.total + 1 }));
    }
  };

  const handleStatusChange = (id, newStatus) => {
    setDemands((prev) =>
      newStatus === status
        ? prev.map((d) => d._id === id ? { ...d, status: newStatus } : d)
        : prev.filter((d) => d._id !== id)
    );
  };

  const handleDelete = (id) => {
    setDemands((prev) => prev.filter((d) => d._id !== id));
    setMeta((m) => ({ ...m, total: Math.max(0, m.total - 1) }));
  };

  const handleTabChange = (s) => { setStatus(s); setPage(1); };
  const handleCategoryChange = (e) => { setCategory(e.target.value); setPage(1); };
  const handlePage = (p) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  return (
    <div className="page">
      <div className="container">

        {/* Page header */}
        <div style={S.pageHead}>
          <div>
            <h1 style={S.title}>Demand Board</h1>
            <p style={S.sub}>
              Can't find what you need? Post a demand — let sellers come to you.
            </p>
          </div>
          <button className="btn btn-amber" style={{ padding: '10px 20px', flexShrink: 0 }} onClick={handlePostClick}>
            + Post Demand
          </button>
        </div>

        {/* Controls row */}
        <div style={S.controlsRow}>
          {/* Status tabs */}
          <div style={S.tabs}>
            {STATUS_TABS.map(({ value, label }) => (
              <button
                key={value}
                style={{ ...S.tab, ...(status === value ? S.tabActive : {}) }}
                onClick={() => handleTabChange(value)}
              >
                {label}
                {status === value && meta.total > 0 && (
                  <span style={S.tabCount}>{meta.total}</span>
                )}
              </button>
            ))}
          </div>

          {/* Category filter */}
          <select style={S.catSelect} value={category} onChange={handleCategoryChange}>
            <option value="">All Categories</option>
            {CATEGORIES.map(({ label, icon }) => (
              <option key={label} value={label}>{icon} {label}</option>
            ))}
          </select>
        </div>

        {/* Demand grid */}
        {loading ? (
          <div style={S.skeletonGrid}>
            {Array.from({ length: 6 }).map((_, i) => <SkeletonDemand key={i} />)}
          </div>
        ) : demands.length === 0 ? (
          <div className="empty-state" style={{ paddingTop: 60 }}>
            <div className="empty-state-icon">📋</div>
            <h3>No {status} demands</h3>
            <p>
              {status === 'open'
                ? "Be the first to post what you're looking for!"
                : `No demands are ${status} yet.`}
            </p>
            {status === 'open' && (
              <button className="btn btn-amber" style={{ marginTop: 16 }} onClick={handlePostClick}>
                Post a Demand
              </button>
            )}
          </div>
        ) : (
          <>
            <div style={S.grid}>
              {demands.map((demand) => (
                <DemandCard
                  key={demand._id}
                  demand={demand}
                  onStatusChange={handleStatusChange}
                  onDelete={handleDelete}
                />
              ))}
            </div>
            <Pagination
              currentPage={meta.currentPage}
              totalPages={meta.totalPages}
              onPageChange={handlePage}
            />
          </>
        )}
      </div>

      {/* Post modal */}
      {showModal && (
        <PostDemandModal
          onClose={() => setShowModal(false)}
          onCreated={handleCreated}
        />
      )}
    </div>
  );
}

function SkeletonDemand() {
  return (
    <div style={{ background: '#FFF', border: '1px solid #E8E8F0', borderRadius: 12, padding: 16 }}>
      <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
        <div style={sk.circle} />
        <div style={{ flex: 1 }}>
          <div style={{ ...sk.line, width: '50%', marginBottom: 6 }} />
          <div style={{ ...sk.line, width: '35%' }} />
        </div>
      </div>
      <div style={{ ...sk.line, width: '80%', marginBottom: 8 }} />
      <div style={{ ...sk.line, width: '95%', marginBottom: 6 }} />
      <div style={{ ...sk.line, width: '70%' }} />
    </div>
  );
}

const sk = {
  circle: { width: 28, height: 28, borderRadius: '50%', background: '#F0F0F8', flexShrink: 0 },
  line:   { height: 11, borderRadius: 6, background: '#F0F0F8' },
};

const S = {
  pageHead: {
    display: 'flex', alignItems: 'flex-start',
    justifyContent: 'space-between', gap: 16,
    padding: '28px 0 0',
  },
  title: {
    fontFamily: "'Syne',sans-serif", fontSize: 26,
    fontWeight: 800, color: '#1A1A2E', marginBottom: 4,
  },
  sub: { fontSize: 14, color: '#8B8DA0', maxWidth: 480 },
  controlsRow: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    gap: 12, margin: '20px 0 16px', flexWrap: 'wrap',
  },
  tabs: {
    display: 'flex', gap: 4,
    background: '#F8F8FC', border: '1px solid #E8E8F0',
    borderRadius: 10, padding: 4,
  },
  tab: {
    display: 'flex', alignItems: 'center', gap: 6,
    padding: '7px 14px', borderRadius: 7, border: 'none',
    background: 'transparent', color: '#8B8DA0',
    fontSize: 13, fontWeight: 600, cursor: 'pointer',
    fontFamily: "'DM Sans',sans-serif", transition: 'all .15s',
  },
  tabActive: { background: '#FFFFFF', color: '#1A1A2E', boxShadow: '0 1px 3px rgba(26,26,46,0.08)' },
  tabCount: {
    background: '#F5A623', color: '#1A1A2E',
    fontSize: 10, fontWeight: 800,
    padding: '1px 6px', borderRadius: 10,
    minWidth: 18, textAlign: 'center',
  },
  catSelect: {
    padding: '8px 12px', border: '1px solid #E8E8F0',
    borderRadius: 8, fontSize: 13, color: '#4B4D6B',
    fontFamily: "'DM Sans',sans-serif", background: '#FFF',
    outline: 'none', cursor: 'pointer',
  },
  skeletonGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 14,
  },
  grid: {
    display: 'grid', gridTemplateColumns: 'repeat(2,1fr)',
    gap: 14, paddingBottom: 16,
  },
};
