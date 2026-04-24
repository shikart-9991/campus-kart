import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getCategoryIcon, timeAgo, formatPrice } from '../../utils/constants';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function DemandCard({ demand, onStatusChange, onDelete }) {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [updating, setUpdating] = useState(false);

  const isOwner = user?._id === demand.postedBy?._id;
  const icon    = getCategoryIcon(demand.category);

  const posterInitials = demand.postedBy
    ? `${demand.postedBy.firstName?.[0] ?? ''}${demand.postedBy.lastName?.[0] ?? ''}`.toUpperCase()
    : '??';

  const statusStyle = {
    open:      { bg: 'rgba(59,130,246,0.1)',  color: '#1e40af', label: '● Open'      },
    fulfilled: { bg: 'rgba(34,197,94,0.1)',   color: '#166534', label: '✓ Fulfilled' },
    closed:    { bg: 'rgba(139,141,160,0.1)', color: '#4B4D6B', label: '✕ Closed'   },
  }[demand.status] ?? { bg: '#F0F0F8', color: '#8B8DA0', label: demand.status };

  const handleStatusChange = async (newStatus) => {
    setUpdating(true);
    try {
      await api.put(`/demands/${demand._id}/status`, { status: newStatus });
      toast.success(`Demand marked as ${newStatus}`);
      onStatusChange?.(demand._id, newStatus);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this demand?')) return;
    try {
      await api.delete(`/demands/${demand._id}`);
      toast.success('Demand deleted');
      onDelete?.(demand._id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleRespond = () => {
    if (!isAuthenticated) { toast.error('Log in to respond'); return; }
    navigate(`/sell?demand=${demand._id}&title=${encodeURIComponent(demand.title)}&category=${encodeURIComponent(demand.category)}`);
  };

  return (
    <div style={S.card}>
      {/* Top row: poster + status */}
      <div style={S.topRow}>
        <div style={S.poster}>
          <div className="avatar avatar-sm" style={{ background: '#F5A623', flexShrink: 0 }}>
            {demand.postedBy?.avatar
              ? <img src={demand.postedBy.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
              : posterInitials}
          </div>
          <div>
            <div style={S.posterName}>
              {demand.postedBy?.firstName} {demand.postedBy?.lastName}
            </div>
            <div style={S.posterMeta}>{demand.postedBy?.college} · {timeAgo(demand.createdAt)}</div>
          </div>
        </div>
        <span style={{ ...S.statusBadge, background: statusStyle.bg, color: statusStyle.color }}>
          {statusStyle.label}
        </span>
      </div>

      {/* Title + description */}
      <div style={S.title}>
        {icon} {demand.title}
      </div>
      <p style={S.desc}>{demand.description}</p>

      {/* Footer: category + budget + type */}
      <div style={S.footer}>
        <div style={S.footerLeft}>
          <span className="chip chip-filter" style={S.catChip}>
            {icon} {demand.category}
          </span>
          {demand.demandType && demand.demandType !== 'either' && (
            <span style={S.typeTag}>
              {demand.demandType === 'buy' ? '🏷️ Buy' : '⏱ Rent'}
            </span>
          )}
        </div>
        {(demand.budgetMin || demand.budgetMax) && (
          <div style={S.budget}>
            <span style={S.budgetLabel}>Budget</span>
            <span style={S.budgetVal}>
              {demand.budgetMin && demand.budgetMax
                ? `${formatPrice(demand.budgetMin)} – ${formatPrice(demand.budgetMax)}`
                : demand.budgetMin
                ? `From ${formatPrice(demand.budgetMin)}`
                : `Up to ${formatPrice(demand.budgetMax)}`}
            </span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div style={S.actions}>
        {/* Respond — visible to others only */}
        {!isOwner && demand.status === 'open' && (
          <button className="btn btn-amber btn-sm" onClick={handleRespond} style={{ flex: 1, justifyContent: 'center' }}>
            📦 I Have This
          </button>
        )}

        {/* Owner controls */}
        {isOwner && (
          <>
            {demand.status === 'open' && (
              <button
                className="btn btn-outline btn-sm"
                onClick={() => handleStatusChange('fulfilled')}
                disabled={updating}
                style={{ flex: 1, justifyContent: 'center', color: '#166534', borderColor: 'rgba(34,197,94,0.4)' }}
              >
                ✓ Mark Fulfilled
              </button>
            )}
            {demand.status === 'open' && (
              <button
                className="btn btn-outline btn-sm"
                onClick={() => handleStatusChange('closed')}
                disabled={updating}
                style={{ flex: 1, justifyContent: 'center' }}
              >
                Close
              </button>
            )}
            <button
              className="btn btn-sm"
              onClick={handleDelete}
              style={{ background: 'rgba(239,68,68,0.08)', color: '#EF4444', border: 'none', borderRadius: 8 }}
            >
              🗑
            </button>
          </>
        )}
      </div>
    </div>
  );
}

const S = {
  card: {
    background: '#FFFFFF', border: '1px solid #E8E8F0',
    borderRadius: 12, padding: 16, transition: 'all .15s',
    display: 'flex', flexDirection: 'column', gap: 10,
  },
  topRow: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  poster: { display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 },
  posterName: { fontSize: 13, fontWeight: 700, color: '#1A1A2E', lineHeight: 1.2 },
  posterMeta: { fontSize: 11, color: '#8B8DA0', marginTop: 1 },
  statusBadge: {
    padding: '3px 10px', borderRadius: 20, fontSize: 11,
    fontWeight: 700, flexShrink: 0, whiteSpace: 'nowrap',
  },
  title: {
    fontFamily: "'Syne',sans-serif", fontWeight: 700,
    fontSize: 14, color: '#1A1A2E', lineHeight: 1.35,
  },
  desc: {
    fontSize: 13, color: '#4B4D6B', lineHeight: 1.6,
    margin: 0,
    display: '-webkit-box', WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical', overflow: 'hidden',
  },
  footer: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
  footerLeft: { display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' },
  catChip: { fontSize: 11, padding: '3px 8px', cursor: 'default' },
  typeTag: {
    fontSize: 11, fontWeight: 600, padding: '3px 8px',
    borderRadius: 20, background: '#F8F8FC',
    border: '1px solid #E8E8F0', color: '#4B4D6B',
  },
  budget: { textAlign: 'right' },
  budgetLabel: { display: 'block', fontSize: 10, color: '#8B8DA0', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px' },
  budgetVal: { fontSize: 13, fontWeight: 700, color: '#E8940F', fontFamily: "'Syne',sans-serif" },
  actions: { display: 'flex', gap: 6, borderTop: '1px solid #E8E8F0', paddingTop: 10, marginTop: 2 },
};
