import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { formatPrice, timeAgo } from '../../utils/constants';
import Pagination from '../common/Pagination';
import toast from 'react-hot-toast';

const LIMIT = 15;

export default function AdminListings() {
  const [listings, setListings] = useState([]);
  const [total, setTotal]       = useState(0);
  const [loading, setLoading]   = useState(true);
  const [page, setPage]         = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: LIMIT };
      if (statusFilter) params.status = statusFilter;
      const { data } = await api.get('/admin/listings', { params });
      setListings(data.listings);
      setTotal(data.total);
    } catch { toast.error('Failed to load listings'); }
    finally { setLoading(false); }
  }, [page, statusFilter]);

  useEffect(() => { fetch(); }, [fetch]);

  const moderate = async (id, updates) => {
    try {
      const { data } = await api.put(`/admin/listings/${id}`, updates);
      setListings((prev) => prev.map((l) => l._id === id ? data.listing : l));
      toast.success('Listing updated');
    } catch { toast.error('Update failed'); }
  };

  const statusColors = {
    active:  { bg: 'rgba(34,197,94,0.1)',   color: '#166534' },
    pending: { bg: 'rgba(245,166,35,0.1)',  color: '#92400e' },
    sold:    { bg: 'rgba(59,130,246,0.1)',  color: '#1e40af' },
    rented:  { bg: 'rgba(139,141,160,0.1)', color: '#4B4D6B' },
    removed: { bg: 'rgba(239,68,68,0.1)',   color: '#991b1b' },
  };

  return (
    <div style={S.page}>
      <div style={S.header}>
        <h2 style={S.title}>Listings</h2>
        <div style={S.controls}>
          <select style={S.select} value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="">All Statuses</option>
            {['active','pending','sold','rented','removed'].map((s) => (
              <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
            ))}
          </select>
          <span style={S.totalLabel}>{total} listings</span>
        </div>
      </div>

      {loading ? (
        <div style={S.loadingWrap}><div className="spinner" /></div>
      ) : (
        <div style={S.tableWrap}>
          <table style={S.table}>
            <thead>
              <tr>
                {['Item','Seller','Category','Price','Status','Listed','Actions'].map((h) => (
                  <th key={h} style={S.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {listings.map((l) => {
                const sc = statusColors[l.status] ?? { bg: '#F0F0F8', color: '#8B8DA0' };
                const price = l.listingType === 'sell' ? formatPrice(l.price)
                  : l.listingType === 'rent' ? formatPrice(l.rentPrice, l.rentPeriod)
                  : formatPrice(l.price);
                return (
                  <tr key={l._id} style={S.tr}>
                    <td style={{ ...S.td, maxWidth: 200 }}>
                      <div style={S.itemCell}>
                        {l.images?.[0]?.url
                          ? <img src={l.images[0].url} alt="" style={S.thumb} />
                          : <div style={{ ...S.thumb, background: '#F0F0F8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>📦</div>}
                        <div style={{ minWidth: 0 }}>
                          <div style={S.itemTitle}>{l.title}</div>
                          <div style={S.itemSub}>{l.condition}</div>
                        </div>
                      </div>
                    </td>
                    <td style={S.td}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: '#1A1A2E' }}>
                        {l.seller?.firstName} {l.seller?.lastName}
                      </div>
                      <div style={{ fontSize: 11, color: '#8B8DA0' }}>{l.seller?.college}</div>
                    </td>
                    <td style={S.td}><span style={S.tag}>{l.category}</span></td>
                    <td style={{ ...S.td, fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 13 }}>{price}</td>
                    <td style={S.td}>
                      <span style={{ ...S.pill, background: sc.bg, color: sc.color }}>{l.status}</span>
                    </td>
                    <td style={{ ...S.td, fontSize: 11, color: '#8B8DA0' }}>{timeAgo(l.createdAt)}</td>
                    <td style={S.td}>
                      <div style={S.actions}>
                        <Link to={`/listing/${l._id}`} style={S.actionBtn} target="_blank">View</Link>
                        {l.status !== 'removed' ? (
                          <button style={{ ...S.actionBtn, ...S.actionDanger }}
                            onClick={() => moderate(l._id, { status: 'removed' })}>Remove</button>
                        ) : (
                          <button style={{ ...S.actionBtn, color: '#166534', borderColor: 'rgba(34,197,94,0.4)' }}
                            onClick={() => moderate(l._id, { status: 'active' })}>Restore</button>
                        )}
                        <button
                          style={{ ...S.actionBtn, ...(l.isFeatured ? { background: 'rgba(245,166,35,0.1)', color: '#92400e', borderColor: 'rgba(245,166,35,0.4)' } : {}) }}
                          onClick={() => moderate(l._id, { isFeatured: !l.isFeatured })}
                          title={l.isFeatured ? 'Remove feature' : 'Feature listing'}
                        >
                          {l.isFeatured ? '★ Featured' : '☆ Feature'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {listings.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#8B8DA0', fontSize: 14 }}>
              No listings found
            </div>
          )}
        </div>
      )}

      <Pagination currentPage={page} totalPages={Math.ceil(total / LIMIT)} onPageChange={setPage} />
    </div>
  );
}

const S = {
  page: { padding: 28 },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  title: { fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 22, color: '#1A1A2E' },
  controls: { display: 'flex', gap: 12, alignItems: 'center' },
  select: { padding: '7px 12px', border: '1px solid #E8E8F0', borderRadius: 8, fontSize: 13, color: '#4B4D6B', fontFamily: "'DM Sans',sans-serif", background: '#FFF', outline: 'none' },
  totalLabel: { fontSize: 13, color: '#8B8DA0' },
  loadingWrap: { display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 },
  tableWrap: { background: '#FFF', border: '1px solid #E8E8F0', borderRadius: 12, overflow: 'hidden' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { background: '#F8F8FC', padding: '10px 14px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#8B8DA0', textAlign: 'left', borderBottom: '1px solid #E8E8F0', whiteSpace: 'nowrap' },
  tr: { borderBottom: '1px solid #E8E8F0', transition: 'background .1s' },
  td: { padding: '11px 14px', fontSize: 13, color: '#1A1A2E', verticalAlign: 'middle' },
  itemCell: { display: 'flex', alignItems: 'center', gap: 10 },
  thumb: { width: 40, height: 34, borderRadius: 6, objectFit: 'cover', flexShrink: 0 },
  itemTitle: { fontWeight: 600, fontSize: 13, color: '#1A1A2E', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 160 },
  itemSub: { fontSize: 11, color: '#8B8DA0' },
  tag: { background: '#F0F0F8', color: '#4B4D6B', padding: '2px 8px', borderRadius: 4, fontSize: 11, fontWeight: 600 },
  pill: { padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700, textTransform: 'capitalize' },
  actions: { display: 'flex', gap: 5 },
  actionBtn: { padding: '4px 10px', borderRadius: 6, border: '1px solid #E8E8F0', background: '#FFF', color: '#4B4D6B', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans',sans-serif", textDecoration: 'none', display: 'inline-flex', alignItems: 'center', whiteSpace: 'nowrap' },
  actionDanger: { color: '#991b1b', borderColor: 'rgba(239,68,68,0.35)', background: 'rgba(239,68,68,0.04)' },
};
