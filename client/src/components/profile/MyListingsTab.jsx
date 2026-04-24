import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { formatPrice, getCategoryIcon, timeAgo } from '../../utils/constants';
import toast from 'react-hot-toast';

export default function MyListingsTab({ userId }) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState('all');

  useEffect(() => {
    api.get(`/listings/user/${userId}`)
      .then(({ data }) => setListings(data.listings))
      .catch(() => toast.error('Failed to load listings'))
      .finally(() => setLoading(false));
  }, [userId]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this listing?')) return;
    try {
      await api.delete(`/listings/${id}`);
      setListings((l) => l.filter((x) => x._id !== id));
      toast.success('Listing deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const statuses   = ['all', 'active', 'pending', 'sold', 'rented'];
  const filtered   = filter === 'all' ? listings : listings.filter((l) => l.status === filter);
  const counts     = statuses.reduce((acc, s) => ({
    ...acc,
    [s]: s === 'all' ? listings.length : listings.filter((l) => l.status === s).length,
  }), {});

  if (loading) return <TabSkeleton />;

  return (
    <div>
      {/* Filter tabs */}
      <div style={S.filterRow}>
        {statuses.map((s) => (
          <button
            key={s}
            style={{ ...S.filterBtn, ...(filter === s ? S.filterBtnOn : {}) }}
            onClick={() => setFilter(s)}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
            {counts[s] > 0 && <span style={S.count}>{counts[s]}</span>}
          </button>
        ))}
        <Link to="/sell" className="btn btn-amber btn-sm" style={{ marginLeft: 'auto' }}>
          + New Listing
        </Link>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📦</div>
          <h3>{filter === 'all' ? "You haven't listed anything yet" : `No ${filter} listings`}</h3>
          {filter === 'all' && (
            <Link to="/sell" className="btn btn-amber" style={{ marginTop: 16 }}>Create your first listing</Link>
          )}
        </div>
      ) : (
        <div style={S.list}>
          {filtered.map((listing) => (
            <ListingRow key={listing._id} listing={listing} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}

function ListingRow({ listing, onDelete }) {
  const icon   = getCategoryIcon(listing.category);
  const img    = listing.images?.[0]?.url;

  const statusStyle = {
    active:  { bg: 'rgba(34,197,94,0.1)',   color: '#166534' },
    pending: { bg: 'rgba(245,166,35,0.1)',  color: '#92400e' },
    sold:    { bg: 'rgba(59,130,246,0.1)',  color: '#1e40af' },
    rented:  { bg: 'rgba(139,141,160,0.1)', color: '#4B4D6B' },
    removed: { bg: 'rgba(239,68,68,0.1)',   color: '#991b1b' },
  }[listing.status] ?? { bg: '#F0F0F8', color: '#8B8DA0' };

  const price = listing.listingType === 'sell'
    ? formatPrice(listing.price)
    : listing.listingType === 'rent'
    ? formatPrice(listing.rentPrice, listing.rentPeriod)
    : `${formatPrice(listing.price)} · ${formatPrice(listing.rentPrice, listing.rentPeriod)}`;

  return (
    <div style={S.row}>
      {/* Thumbnail */}
      <div style={S.thumb}>
        {img
          ? <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : <span style={{ fontSize: 22 }}>{icon}</span>}
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={S.rowTitle}>{listing.title}</div>
        <div style={S.rowMeta}>
          {listing.category} · {timeAgo(listing.createdAt)} · 👁 {listing.views} views
        </div>
        <div style={S.priceRow}>
          <span style={S.price}>{price}</span>
          <span style={{ ...S.statusBadge, background: statusStyle.bg, color: statusStyle.color }}>
            {listing.status}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div style={S.rowActions}>
        <Link to={`/listing/${listing._id}`} className="btn btn-outline btn-sm">View</Link>
        <Link to={`/listing/${listing._id}/edit`} className="btn btn-outline btn-sm">Edit</Link>
        <button
          className="btn btn-sm"
          onClick={() => onDelete(listing._id)}
          style={{ background: 'rgba(239,68,68,0.08)', color: '#EF4444', border: 'none', borderRadius: 8 }}
        >🗑</button>
      </div>
    </div>
  );
}

function TabSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} style={{ ...S.row, background: '#F8F8FC' }}>
          <div style={{ ...S.thumb, background: '#E8E8F0' }} />
          <div style={{ flex: 1 }}>
            <div style={{ height: 14, background: '#E8E8F0', borderRadius: 6, width: '60%', marginBottom: 8 }} />
            <div style={{ height: 11, background: '#E8E8F0', borderRadius: 6, width: '40%' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

const S = {
  filterRow: { display: 'flex', gap: 6, alignItems: 'center', marginBottom: 16, flexWrap: 'wrap' },
  filterBtn: {
    display: 'flex', alignItems: 'center', gap: 5,
    padding: '5px 12px', borderRadius: 8, border: '1px solid #E8E8F0',
    background: '#FFF', color: '#8B8DA0', fontSize: 12, fontWeight: 600,
    cursor: 'pointer', fontFamily: "'DM Sans',sans-serif", transition: 'all .15s',
  },
  filterBtnOn: { background: '#1A1A2E', color: '#FFF', borderColor: '#1A1A2E' },
  count: {
    background: '#F5A623', color: '#1A1A2E', fontSize: 10,
    fontWeight: 800, padding: '1px 5px', borderRadius: 10,
  },
  list: { display: 'flex', flexDirection: 'column', gap: 10 },
  row: {
    display: 'flex', alignItems: 'center', gap: 14,
    background: '#FFF', border: '1px solid #E8E8F0',
    borderRadius: 10, padding: 12,
  },
  thumb: {
    width: 60, height: 52, borderRadius: 8, flexShrink: 0,
    background: '#F0F0F8', overflow: 'hidden',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  rowTitle: {
    fontFamily: "'Syne',sans-serif", fontWeight: 700,
    fontSize: 14, color: '#1A1A2E', marginBottom: 3,
    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
  },
  rowMeta:   { fontSize: 11, color: '#8B8DA0', marginBottom: 5 },
  priceRow:  { display: 'flex', alignItems: 'center', gap: 8 },
  price:     { fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 14, color: '#1A1A2E' },
  statusBadge: { padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700, textTransform: 'capitalize' },
  rowActions: { display: 'flex', gap: 6, flexShrink: 0 },
};
