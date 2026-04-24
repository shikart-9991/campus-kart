import { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

// ── Listings ──────────────────────────────────────────────
export const useListings = (params = {}) => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1, currentPage: 1 });

  const fetch = useCallback(async (overrides = {}) => {
    setLoading(true);
    try {
      const { data } = await api.get('/listings', { params: { ...params, ...overrides } });
      setListings(data.listings);
      setMeta({ total: data.total, totalPages: data.totalPages, currentPage: data.currentPage });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load listings');
    } finally {
      setLoading(false);
    }
  }, []); // eslint-disable-line

  useEffect(() => { fetch(); }, []); // eslint-disable-line
  return { listings, loading, meta, refetch: fetch };
};

export const useListing = (id) => {
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api.get(`/listings/${id}`)
      .then(({ data }) => setListing(data.listing))
      .catch(() => toast.error('Listing not found'))
      .finally(() => setLoading(false));
  }, [id]);

  return { listing, loading, setListing };
};

// ── Demands ───────────────────────────────────────────────
export const useDemands = (params = {}) => {
  const [demands, setDemands] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async (overrides = {}) => {
    setLoading(true);
    try {
      const { data } = await api.get('/demands', { params: { ...params, ...overrides } });
      setDemands(data.demands);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load demands');
    } finally {
      setLoading(false);
    }
  }, []); // eslint-disable-line

  useEffect(() => { fetch(); }, []); // eslint-disable-line
  return { demands, loading, refetch: fetch, setDemands };
};

// ── Orders ────────────────────────────────────────────────
export const useOrders = (type = 'my') => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const endpoint = type === 'sales' ? '/orders/sales' : '/orders/my';
    api.get(endpoint)
      .then(({ data }) => setOrders(data.orders))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  }, [type]);

  return { orders, loading, setOrders };
};

// ── Admin stats ───────────────────────────────────────────
// FIX: now returns loading so AdminDashboard can show a spinner
export const useAdminStats = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats')
      .then(({ data }) => setStats(data.stats))
      .catch((err) => {
        // 403 = not admin, don't toast — AdminRoute handles the UI
        if (err.response?.status !== 403) {
          toast.error('Failed to load stats');
        }
      })
      .finally(() => setLoading(false));
  }, []);

  return { stats, loading };
};
