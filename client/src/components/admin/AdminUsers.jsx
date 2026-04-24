import React, { useState, useEffect, useCallback } from 'react';
import api from '../../utils/api';
import { timeAgo } from '../../utils/constants';
import Pagination from '../common/Pagination';
import toast from 'react-hot-toast';

const LIMIT = 15;

export default function AdminUsers() {
  const [users, setUsers]   = useState([]);
  const [total, setTotal]   = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage]     = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: LIMIT };
      if (search) params.search = search;
      const { data } = await api.get('/admin/users', { params });
      setUsers(data.users);
      setTotal(data.total);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { fetch(); }, [fetch]);

  const updateUser = async (id, updates) => {
    try {
      const { data } = await api.put(`/admin/users/${id}`, updates);
      setUsers((prev) => prev.map((u) => u._id === id ? data.user : u));
      toast.success('User updated');
    } catch { toast.error('Update failed'); }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const initials = (u) => `${u.firstName?.[0] ?? ''}${u.lastName?.[0] ?? ''}`.toUpperCase();

  return (
    <div style={S.page}>
      <div style={S.header}>
        <h2 style={S.title}>Users</h2>
        <form onSubmit={handleSearch} style={S.searchForm}>
          <input
            style={S.searchInput}
            placeholder="Search by name, email, college…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <button type="submit" className="btn btn-navy btn-sm">Search</button>
          {search && (
            <button type="button" className="btn btn-outline btn-sm" onClick={() => { setSearch(''); setSearchInput(''); }}>
              Clear
            </button>
          )}
        </form>
        <span style={S.totalLabel}>{total} users</span>
      </div>

      {loading ? (
        <div style={S.loadingWrap}><div className="spinner" /></div>
      ) : (
        <div style={S.tableWrap}>
          <table style={S.table}>
            <thead>
              <tr>
                {['User','Email','College','Role','Status','Joined','Actions'].map((h) => (
                  <th key={h} style={S.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} style={{ ...S.tr, opacity: u.isActive ? 1 : 0.55 }}>
                  <td style={S.td}>
                    <div style={S.userCell}>
                      <div style={{ ...S.avatar, background: u.role === 'admin' ? '#EF4444' : '#F5A623' }}>
                        {u.avatar
                          ? <img src={u.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                          : initials(u)}
                      </div>
                      <div>
                        <div style={S.userName}>{u.firstName} {u.lastName}</div>
                        <div style={{ fontSize: 11, color: '#8B8DA0' }}>
                          ★ {u.rating > 0 ? u.rating.toFixed(1) : '—'} ({u.totalReviews})
                        </div>
                      </div>
                    </div>
                  </td>
                  <td style={{ ...S.td, fontSize: 12 }}>{u.email}</td>
                  <td style={{ ...S.td, fontSize: 12, color: '#4B4D6B' }}>{u.college}</td>
                  <td style={S.td}>
                    <span style={{ ...S.rolePill, ...(u.role === 'admin' ? S.roleAdmin : S.roleUser) }}>
                      {u.role}
                    </span>
                  </td>
                  <td style={S.td}>
                    <span style={{ ...S.statusPill, ...(u.isActive ? S.statusActive : S.statusOff) }}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{ ...S.td, fontSize: 11, color: '#8B8DA0' }}>{timeAgo(u.createdAt)}</td>
                  <td style={S.td}>
                    <div style={S.actions}>
                      <button
                        style={S.actionBtn}
                        onClick={() => updateUser(u._id, { role: u.role === 'admin' ? 'user' : 'admin' })}
                        title={u.role === 'admin' ? 'Revoke admin' : 'Make admin'}
                      >
                        {u.role === 'admin' ? '⬇ User' : '⬆ Admin'}
                      </button>
                      <button
                        style={{ ...S.actionBtn, ...(u.isActive ? S.actionDanger : S.actionGreen) }}
                        onClick={() => updateUser(u._id, { isActive: !u.isActive })}
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#8B8DA0', fontSize: 14 }}>
              No users found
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
  header: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, flexWrap: 'wrap' },
  title: { fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 22, color: '#1A1A2E' },
  searchForm: { display: 'flex', gap: 8, flex: 1, maxWidth: 400 },
  searchInput: { flex: 1, padding: '7px 12px', border: '1px solid #E8E8F0', borderRadius: 8, fontSize: 13, fontFamily: "'DM Sans',sans-serif", outline: 'none', color: '#1A1A2E' },
  totalLabel: { fontSize: 13, color: '#8B8DA0', marginLeft: 'auto' },
  loadingWrap: { display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 },
  tableWrap: { background: '#FFF', border: '1px solid #E8E8F0', borderRadius: 12, overflow: 'hidden' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { background: '#F8F8FC', padding: '10px 14px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#8B8DA0', textAlign: 'left', borderBottom: '1px solid #E8E8F0', whiteSpace: 'nowrap' },
  tr: { borderBottom: '1px solid #E8E8F0', transition: 'background .1s' },
  td: { padding: '11px 14px', fontSize: 13, color: '#1A1A2E', verticalAlign: 'middle' },
  userCell: { display: 'flex', alignItems: 'center', gap: 10 },
  avatar: { width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, fontFamily: "'Syne',sans-serif", color: '#1A1A2E', flexShrink: 0, overflow: 'hidden' },
  userName: { fontWeight: 600, fontSize: 13, color: '#1A1A2E' },
  rolePill: { padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700, textTransform: 'capitalize' },
  roleAdmin: { background: 'rgba(239,68,68,0.1)', color: '#991b1b' },
  roleUser:  { background: 'rgba(139,141,160,0.1)', color: '#4B4D6B' },
  statusPill: { padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700 },
  statusActive: { background: 'rgba(34,197,94,0.1)', color: '#166534' },
  statusOff:    { background: 'rgba(139,141,160,0.1)', color: '#4B4D6B' },
  actions: { display: 'flex', gap: 5 },
  actionBtn: { padding: '4px 10px', borderRadius: 6, border: '1px solid #E8E8F0', background: '#FFF', color: '#4B4D6B', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans',sans-serif", whiteSpace: 'nowrap' },
  actionDanger: { color: '#991b1b', borderColor: 'rgba(239,68,68,0.35)', background: 'rgba(239,68,68,0.04)' },
  actionGreen:  { color: '#166534', borderColor: 'rgba(34,197,94,0.4)', background: 'rgba(34,197,94,0.05)' },
};
