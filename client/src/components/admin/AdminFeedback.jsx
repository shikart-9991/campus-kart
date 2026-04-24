import React, { useState, useEffect, useCallback } from 'react';
import api from '../../utils/api';
import { timeAgo } from '../../utils/constants';
import Pagination from '../common/Pagination';
import toast from 'react-hot-toast';

const LIMIT = 15;
const TYPE_LABELS = { general: '💬', bug: '🐛', feature: '✨', complaint: '⚠️' };
const STARS = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);

export default function AdminFeedback() {
  const [items, setItems]   = useState([]);
  const [total, setTotal]   = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage]     = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [replyId, setReplyId] = useState(null);
  const [replyText, setReplyText] = useState('');

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: LIMIT };
      if (statusFilter) params.status = statusFilter;
      const { data } = await api.get('/admin/feedback', { params });
      setItems(data.feedback);
      setTotal(data.total);
    } catch { toast.error('Failed to load feedback'); }
    finally { setLoading(false); }
  }, [page, statusFilter]);

  useEffect(() => { fetch(); }, [fetch]);

  const handleReply = async (id) => {
    if (!replyText.trim()) { toast.error('Enter a reply'); return; }
    try {
      const { data } = await api.put(`/admin/feedback/${id}`, { adminReply: replyText });
      setItems((prev) => prev.map((f) => f._id === id ? data.feedback : f));
      setReplyId(null);
      setReplyText('');
      toast.success('Reply sent');
    } catch { toast.error('Failed to reply'); }
  };

  const statusStyle = {
    new:     { bg: 'rgba(59,130,246,0.1)',  color: '#1e40af', label: '● New'     },
    read:    { bg: 'rgba(139,141,160,0.1)', color: '#4B4D6B', label: '● Read'    },
    replied: { bg: 'rgba(34,197,94,0.1)',   color: '#166534', label: '✓ Replied' },
  };

  return (
    <div style={S.page}>
      <div style={S.header}>
        <h2 style={S.title}>Feedback Inbox</h2>
        <div style={S.controls}>
          <select style={S.select} value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="">All</option>
            <option value="new">New</option>
            <option value="read">Read</option>
            <option value="replied">Replied</option>
          </select>
          <span style={S.totalLabel}>{total} messages</span>
        </div>
      </div>

      {loading ? (
        <div style={S.loadingWrap}><div className="spinner" /></div>
      ) : items.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#8B8DA0' }}>No feedback messages</div>
      ) : (
        <div style={S.list}>
          {items.map((fb) => {
            const sc = statusStyle[fb.status] ?? statusStyle.new;
            const isReplying = replyId === fb._id;
            return (
              <div key={fb._id} style={{ ...S.card, ...(fb.status === 'new' ? S.cardNew : {}) }}>
                {/* Header */}
                <div style={S.cardHead}>
                  <div style={S.posterInfo}>
                    <div style={S.avatar}>
                      {fb.user
                        ? `${fb.user.firstName?.[0] ?? ''}${fb.user.lastName?.[0] ?? ''}`.toUpperCase()
                        : (fb.name?.[0] ?? '?').toUpperCase()}
                    </div>
                    <div>
                      <div style={S.posterName}>
                        {fb.user ? `${fb.user.firstName} ${fb.user.lastName}` : fb.name ?? 'Anonymous'}
                      </div>
                      <div style={S.posterMeta}>
                        {fb.email} · {timeAgo(fb.createdAt)}
                      </div>
                    </div>
                  </div>
                  <div style={S.headRight}>
                    <span style={{ color: '#F5A623', fontSize: 13 }}>{STARS(fb.rating)}</span>
                    <span style={{ ...S.typeBadge }}>{TYPE_LABELS[fb.type] ?? '💬'} {fb.type}</span>
                    <span style={{ ...S.statusBadge, background: sc.bg, color: sc.color }}>{sc.label}</span>
                  </div>
                </div>

                {/* Message */}
                <p style={S.message}>{fb.message}</p>

                {/* Admin reply if exists */}
                {fb.adminReply && (
                  <div style={S.adminReply}>
                    <div style={S.adminReplyLabel}>Your reply</div>
                    <p style={{ fontSize: 13, color: '#4B4D6B', margin: 0 }}>{fb.adminReply}</p>
                  </div>
                )}

                {/* Reply form */}
                {isReplying && (
                  <div style={S.replyForm}>
                    <textarea
                      className="form-input"
                      rows={3}
                      placeholder="Write your reply…"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      style={{ resize: 'none', marginBottom: 8 }}
                      autoFocus
                    />
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-amber btn-sm" onClick={() => handleReply(fb._id)}>Send Reply</button>
                      <button className="btn btn-outline btn-sm" onClick={() => { setReplyId(null); setReplyText(''); }}>Cancel</button>
                    </div>
                  </div>
                )}

                {/* Actions */}
                {!isReplying && !fb.adminReply && (
                  <button
                    className="btn btn-outline btn-sm"
                    style={{ alignSelf: 'flex-start', marginTop: 4 }}
                    onClick={() => { setReplyId(fb._id); setReplyText(''); }}
                  >
                    ↩ Reply
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Pagination currentPage={page} totalPages={Math.ceil(total / LIMIT)} onPageChange={setPage} />
    </div>
  );
}

const S = {
  page: { padding: 28 },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, gap: 12, flexWrap: 'wrap' },
  title: { fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 22, color: '#1A1A2E' },
  controls: { display: 'flex', gap: 12, alignItems: 'center' },
  select: { padding: '7px 12px', border: '1px solid #E8E8F0', borderRadius: 8, fontSize: 13, color: '#4B4D6B', fontFamily: "'DM Sans',sans-serif", background: '#FFF', outline: 'none' },
  totalLabel: { fontSize: 13, color: '#8B8DA0' },
  loadingWrap: { display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 },
  list: { display: 'flex', flexDirection: 'column', gap: 10 },
  card: { background: '#FFF', border: '1px solid #E8E8F0', borderRadius: 12, padding: 16, display: 'flex', flexDirection: 'column', gap: 10 },
  cardNew: { borderLeft: '3px solid #3B82F6' },
  cardHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  posterInfo: { display: 'flex', gap: 10, alignItems: 'center' },
  avatar: { width: 34, height: 34, borderRadius: '50%', background: '#F5A623', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800, fontFamily: "'Syne',sans-serif", color: '#1A1A2E', flexShrink: 0 },
  posterName: { fontWeight: 700, fontSize: 13, color: '#1A1A2E' },
  posterMeta: { fontSize: 11, color: '#8B8DA0' },
  headRight: { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', flexShrink: 0 },
  typeBadge: { fontSize: 11, fontWeight: 600, color: '#4B4D6B', background: '#F0F0F8', padding: '2px 8px', borderRadius: 4, textTransform: 'capitalize' },
  statusBadge: { fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 20 },
  message: { fontSize: 13, color: '#4B4D6B', lineHeight: 1.7, margin: 0 },
  adminReply: { background: 'rgba(245,166,35,0.06)', border: '1px solid rgba(245,166,35,0.2)', borderRadius: 8, padding: 12 },
  adminReplyLabel: { fontSize: 10, fontWeight: 700, color: '#E8940F', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 },
  replyForm: { background: '#F8F8FC', borderRadius: 8, padding: 12, border: '1px solid #E8E8F0' },
};
