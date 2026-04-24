import React, { useState, useEffect, useCallback } from 'react';
import api from '../../utils/api';
import { getCategoryIcon, timeAgo, formatPrice } from '../../utils/constants';
import Pagination from '../common/Pagination';
import toast from 'react-hot-toast';

const LIMIT = 15;

export default function AdminDemands() {
  const [demands, setDemands] = useState([]);
  const [total, setTotal]     = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage]       = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: LIMIT };
      if (statusFilter) params.status = statusFilter;
      const { data } = await api.get('/admin/demands', { params });
      setDemands(data.demands);
      setTotal(data.total);
    } catch { toast.error('Failed to load demands'); }
    finally { setLoading(false); }
  }, [page, statusFilter]);

  useEffect(() => { fetch(); }, [fetch]);

  const closeDemand = async (id) => {
    try {
      await api.put(`/demands/${id}/status`, { status: 'closed' });
      setDemands((prev) => prev.filter((d) => d._id !== id));
      setTotal((t) => t - 1);
      toast.success('Demand closed');
    } catch { toast.error('Failed to close demand'); }
  };

  const statusStyle = {
    open:      { bg: 'rgba(59,130,246,0.1)',  color: '#1e40af' },
    fulfilled: { bg: 'rgba(34,197,94,0.1)',   color: '#166534' },
    closed:    { bg: 'rgba(139,141,160,0.1)', color: '#4B4D6B' },
  };

  return (
    <div style={S.page}>
      <div style={S.header}>
        <h2 style={S.title}>Demands</h2>
        <div style={S.controls}>
          <select style={S.select} value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="">All Statuses</option>
            <option value="open">Open</option>
            <option value="fulfilled">Fulfilled</option>
            <option value="closed">Closed</option>
          </select>
          <span style={S.totalLabel}>{total} demands</span>
        </div>
      </div>

      {loading ? (
        <div style={S.loadingWrap}><div className="spinner" /></div>
      ) : (
        <div style={S.tableWrap}>
          <table style={S.table}>
            <thead>
              <tr>
                {['Demand','Posted By','Category','Budget','Type','Status','Date','Actions'].map((h) => (
                  <th key={h} style={S.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {demands.map((d) => {
                const sc = statusStyle[d.status] ?? statusStyle.closed;
                const icon = getCategoryIcon(d.category);
                return (
                  <tr key={d._id} style={S.tr}>
                    <td style={{ ...S.td, maxWidth: 220 }}>
                      <div style={S.demandTitle}>{icon} {d.title}</div>
                      <div style={S.demandDesc}>{d.description}</div>
                    </td>
                    <td style={S.td}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: '#1A1A2E' }}>
                        {d.postedBy?.firstName} {d.postedBy?.lastName}
                      </div>
                      <div style={{ fontSize: 11, color: '#8B8DA0' }}>{d.postedBy?.college}</div>
                    </td>
                    <td style={S.td}><span style={S.catTag}>{d.category}</span></td>
                    <td style={{ ...S.td, fontSize: 12, fontFamily: "'Syne',sans-serif", fontWeight: 600, color: '#E8940F' }}>
                      {d.budgetMin || d.budgetMax
                        ? `${d.budgetMin ? formatPrice(d.budgetMin) : '—'} – ${d.budgetMax ? formatPrice(d.budgetMax) : '∞'}`
                        : 'Flexible'}
                    </td>
                    <td style={S.td}>
                      <span style={S.typeTag}>
                        {d.demandType === 'buy' ? '🏷️ Buy' : d.demandType === 'rent' ? '⏱ Rent' : '⇄ Either'}
                      </span>
                    </td>
                    <td style={S.td}>
                      <span style={{ ...S.pill, background: sc.bg, color: sc.color, textTransform: 'capitalize' }}>
                        {d.status}
                      </span>
                    </td>
                    <td style={{ ...S.td, fontSize: 11, color: '#8B8DA0' }}>{timeAgo(d.createdAt)}</td>
                    <td style={S.td}>
                      {d.status === 'open' && (
                        <button
                          style={{ ...S.actionBtn, ...S.actionDanger }}
                          onClick={() => closeDemand(d._id)}
                        >
                          Close
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {demands.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#8B8DA0', fontSize: 14 }}>
              No demands found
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
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, gap: 12, flexWrap: 'wrap' },
  title: { fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 22, color: '#1A1A2E' },
  controls: { display: 'flex', gap: 12, alignItems: 'center' },
  select: { padding: '7px 12px', border: '1px solid #E8E8F0', borderRadius: 8, fontSize: 13, color: '#4B4D6B', fontFamily: "'DM Sans',sans-serif", background: '#FFF', outline: 'none' },
  totalLabel: { fontSize: 13, color: '#8B8DA0' },
  loadingWrap: { display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 },
  tableWrap: { background: '#FFF', border: '1px solid #E8E8F0', borderRadius: 12, overflow: 'hidden' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { background: '#F8F8FC', padding: '10px 14px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#8B8DA0', textAlign: 'left', borderBottom: '1px solid #E8E8F0', whiteSpace: 'nowrap' },
  tr: { borderBottom: '1px solid #E8E8F0' },
  td: { padding: '11px 14px', fontSize: 13, color: '#1A1A2E', verticalAlign: 'middle' },
  demandTitle: { fontWeight: 700, fontSize: 13, color: '#1A1A2E', marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 200 },
  demandDesc: { fontSize: 11, color: '#8B8DA0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 200 },
  catTag: { background: '#F0F0F8', color: '#4B4D6B', padding: '2px 8px', borderRadius: 4, fontSize: 11, fontWeight: 600 },
  typeTag: { fontSize: 11, fontWeight: 600, color: '#4B4D6B' },
  pill: { padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700 },
  actionBtn: { padding: '4px 10px', borderRadius: 6, border: '1px solid #E8E8F0', background: '#FFF', color: '#4B4D6B', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans',sans-serif" },
  actionDanger: { color: '#991b1b', borderColor: 'rgba(239,68,68,0.35)', background: 'rgba(239,68,68,0.04)' },
};
