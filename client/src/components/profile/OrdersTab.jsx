import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { formatPrice, timeAgo } from '../../utils/constants';
import toast from 'react-hot-toast';

export default function OrdersTab() {
  const [tab, setTab]       = useState('purchases');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const endpoint = tab === 'purchases' ? '/orders/my' : '/orders/sales';
    api.get(endpoint)
      .then(({ data }) => setOrders(data.orders))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  }, [tab]);

  const handleStatusUpdate = async (orderId, status) => {
    try {
      const { data } = await api.put(`/orders/${orderId}/status`, { status });
      setOrders((prev) => prev.map((o) => o._id === orderId ? data.order : o));
      toast.success(`Order marked as ${status}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const handleReview = async (orderId, rating, comment) => {
    try {
      await api.post(`/orders/${orderId}/review`, {
        rating, comment,
        reviewFor: tab === 'purchases' ? 'seller' : 'buyer',
      });
      toast.success('Review submitted!');
      setOrders((prev) =>
        prev.map((o) =>
          o._id === orderId
            ? { ...o, buyerReview: tab === 'purchases' ? { rating, comment } : o.buyerReview }
            : o
        )
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Review failed');
    }
  };

  return (
    <div>
      {/* Purchases / Sales toggle */}
      <div style={S.toggleRow}>
        {[
          { v: 'purchases', l: '🛍 My Purchases' },
          { v: 'sales',     l: '💰 My Sales'     },
        ].map(({ v, l }) => (
          <button
            key={v}
            style={{ ...S.toggleBtn, ...(tab === v ? S.toggleBtnOn : {}) }}
            onClick={() => setTab(v)}
          >
            {l}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading-page" style={{ minHeight: 200 }}><div className="spinner" /></div>
      ) : orders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">{tab === 'purchases' ? '🛍' : '💰'}</div>
          <h3>No {tab} yet</h3>
          <p>{tab === 'purchases' ? 'Browse listings and place your first order.' : 'Create a listing to start selling.'}</p>
          {tab === 'purchases'
            ? <Link to="/browse" className="btn btn-amber" style={{ marginTop: 16 }}>Browse Listings</Link>
            : <Link to="/sell"   className="btn btn-amber" style={{ marginTop: 16 }}>Create Listing</Link>}
        </div>
      ) : (
        <div style={S.list}>
          {orders.map((order) => (
            <OrderRow
              key={order._id}
              order={order}
              mode={tab}
              onStatusUpdate={handleStatusUpdate}
              onReview={handleReview}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function OrderRow({ order, mode, onStatusUpdate, onReview }) {
  const [showReview, setShowReview]     = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const isBuyer = mode === 'purchases';
  const other   = isBuyer ? order.seller : order.buyer;
  const img     = order.listing?.images?.[0]?.url;
  const hasReview = isBuyer ? !!order.buyerReview : !!order.sellerReview;

  const statusColor = {
    pending:   { bg: 'rgba(245,166,35,0.1)',  color: '#92400e' },
    confirmed: { bg: 'rgba(59,130,246,0.1)',  color: '#1e40af' },
    completed: { bg: 'rgba(34,197,94,0.1)',   color: '#166534' },
    cancelled: { bg: 'rgba(139,141,160,0.1)', color: '#4B4D6B' },
    disputed:  { bg: 'rgba(239,68,68,0.1)',   color: '#991b1b' },
  }[order.status] ?? { bg: '#F0F0F8', color: '#8B8DA0' };

  const submitReview = () => {
    onReview(order._id, reviewRating, reviewComment);
    setShowReview(false);
  };

  return (
    <div style={S.orderRow}>
      {/* Header */}
      <div style={S.orderHead}>
        <div style={S.orderThumb}>
          {img
            ? <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : <span style={{ fontSize: 18 }}>📦</span>}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={S.orderTitle}>{order.listing?.title ?? 'Listing removed'}</div>
          <div style={S.orderMeta}>
            {order.orderType === 'buy' ? '🏷️ Purchase' : '⏱ Rental'} ·
            {other ? ` ${isBuyer ? 'Seller' : 'Buyer'}: ${other.firstName} ${other.lastName}` : ''} ·
            {timeAgo(order.createdAt)}
          </div>
          {order.orderType === 'rent' && order.rentStartDate && (
            <div style={{ fontSize: 11, color: '#8B8DA0', marginTop: 2 }}>
              📅 {new Date(order.rentStartDate).toLocaleDateString('en-IN')} →{' '}
              {new Date(order.rentEndDate).toLocaleDateString('en-IN')} ({order.rentDays} days)
            </div>
          )}
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={S.orderAmount}>{formatPrice(order.amount)}</div>
          <span style={{ ...S.statusPill, background: statusColor.bg, color: statusColor.color }}>
            {order.status}
          </span>
        </div>
      </div>

      {/* Action buttons */}
      <div style={S.orderActions}>
        {/* Seller: confirm / complete pending orders */}
        {!isBuyer && order.status === 'pending' && (
          <>
            <button className="btn btn-outline btn-sm" style={{ color: '#166534', borderColor: 'rgba(34,197,94,0.4)' }}
              onClick={() => onStatusUpdate(order._id, 'confirmed')}>
              ✓ Confirm
            </button>
            <button className="btn btn-outline btn-sm" style={{ color: '#EF4444', borderColor: 'rgba(239,68,68,0.3)' }}
              onClick={() => onStatusUpdate(order._id, 'cancelled')}>
              ✕ Decline
            </button>
          </>
        )}
        {/* Either: mark complete */}
        {order.status === 'confirmed' && (
          <button className="btn btn-outline btn-sm" style={{ color: '#166534', borderColor: 'rgba(34,197,94,0.4)' }}
            onClick={() => onStatusUpdate(order._id, 'completed')}>
            ✓ Mark Completed
          </button>
        )}
        {/* Buyer: cancel pending */}
        {isBuyer && order.status === 'pending' && (
          <button className="btn btn-outline btn-sm" style={{ color: '#EF4444', borderColor: 'rgba(239,68,68,0.3)' }}
            onClick={() => onStatusUpdate(order._id, 'cancelled')}>
            Cancel Order
          </button>
        )}
        {/* Review — only after completion, only once */}
        {order.status === 'completed' && !hasReview && (
          <button className="btn btn-outline btn-sm" onClick={() => setShowReview((v) => !v)}>
            ⭐ Leave Review
          </button>
        )}
        {hasReview && (
          <span style={{ fontSize: 12, color: '#22C55E', fontWeight: 600 }}>⭐ Review submitted</span>
        )}
        {order.listing?._id && (
          <Link to={`/listing/${order.listing._id}`} className="btn btn-outline btn-sm" style={{ marginLeft: 'auto' }}>
            View Listing
          </Link>
        )}
      </div>

      {/* Inline review form */}
      {showReview && (
        <div style={S.reviewForm}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#1A1A2E', marginBottom: 8 }}>
            Rate {isBuyer ? 'the seller' : 'the buyer'}
          </div>
          {/* Star picker */}
          <div style={{ display: 'flex', gap: 4, marginBottom: 10 }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} style={S.starBtn} onClick={() => setReviewRating(n)}>
                <span style={{ color: n <= reviewRating ? '#F5A623' : '#E8E8F0', fontSize: 22 }}>★</span>
              </button>
            ))}
          </div>
          <textarea
            className="form-input"
            rows={2}
            placeholder="Share your experience…"
            value={reviewComment}
            onChange={(e) => setReviewComment(e.target.value)}
            style={{ marginBottom: 8, resize: 'none' }}
          />
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-amber btn-sm" onClick={submitReview}>Submit Review</button>
            <button className="btn btn-outline btn-sm" onClick={() => setShowReview(false)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}

const S = {
  toggleRow: { display: 'flex', gap: 6, marginBottom: 16 },
  toggleBtn: {
    padding: '7px 16px', borderRadius: 8, border: '1px solid #E8E8F0',
    background: '#FFF', color: '#8B8DA0', fontSize: 13, fontWeight: 600,
    cursor: 'pointer', fontFamily: "'DM Sans',sans-serif", transition: 'all .15s',
  },
  toggleBtnOn: { background: '#1A1A2E', color: '#FFF', borderColor: '#1A1A2E' },
  list: { display: 'flex', flexDirection: 'column', gap: 10 },
  orderRow: {
    background: '#FFF', border: '1px solid #E8E8F0',
    borderRadius: 10, padding: 14, display: 'flex',
    flexDirection: 'column', gap: 10,
  },
  orderHead: { display: 'flex', gap: 12, alignItems: 'flex-start' },
  orderThumb: {
    width: 52, height: 44, borderRadius: 8, flexShrink: 0,
    background: '#F0F0F8', overflow: 'hidden',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  orderTitle: {
    fontFamily: "'Syne',sans-serif", fontWeight: 700,
    fontSize: 14, color: '#1A1A2E', marginBottom: 3,
    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
  },
  orderMeta:   { fontSize: 11, color: '#8B8DA0' },
  orderAmount: { fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 15, color: '#1A1A2E', marginBottom: 4 },
  statusPill: { padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700, textTransform: 'capitalize' },
  orderActions: { display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' },
  reviewForm: { background: '#F8F8FC', borderRadius: 8, padding: 14, border: '1px solid #E8E8F0' },
  starBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: 0, lineHeight: 1 },
};
