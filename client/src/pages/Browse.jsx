import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import FilterBar from '../components/listings/FilterBar';
import ListingGrid from '../components/listings/ListingGrid';
import Pagination from '../components/common/Pagination';
import toast from 'react-hot-toast';

const DEFAULT_FILTERS = {
  search: '', category: '', listingType: '',
  condition: '', college: '', minPrice: '', maxPrice: '',
  sort: '-createdAt', page: 1,
};
const LIMIT = 12;

export default function Browse() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState(() => ({
    ...DEFAULT_FILTERS,
    search:      searchParams.get('search')   || '',
    category:    searchParams.get('category') || '',
    listingType: searchParams.get('type')     || '',
  }));

  const [listings, setListings]   = useState([]);
  const [meta, setMeta]           = useState({ total: 0, totalPages: 1, currentPage: 1 });
  const [loading, setLoading]     = useState(true);
  const [viewMode, setViewMode]   = useState('grid');
  const debounceRef               = useRef(null);

  const fetchListings = useCallback(async (f) => {
    setLoading(true);
    try {
      const params = {
        limit: LIMIT, page: f.page, sort: f.sort,
        ...(f.search      && { search:      f.search      }),
        ...(f.category    && { category:    f.category    }),
        ...(f.listingType && { listingType: f.listingType }),
        ...(f.condition   && { condition:   f.condition   }),
        ...(f.college     && { college:     f.college     }),
        ...(f.minPrice    && { minPrice:    f.minPrice    }),
        ...(f.maxPrice    && { maxPrice:    f.maxPrice    }),
      };
      const { data } = await api.get('/listings', { params });
      setListings(data.listings);
      setMeta({ total: data.total, totalPages: data.totalPages, currentPage: data.currentPage });
    } catch {
      toast.error('Failed to load listings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchListings(filters);
      const p = {};
      if (filters.search)      p.search   = filters.search;
      if (filters.category)    p.category = filters.category;
      if (filters.listingType) p.type     = filters.listingType;
      setSearchParams(p, { replace: true });
    }, filters.search ? 400 : 0);
    return () => clearTimeout(debounceRef.current);
  }, [filters]); // eslint-disable-line

  const handleFiltersChange = (f) => setFilters(f);
  const handlePage = (p) => {
    setFilters((f) => ({ ...f, page: p }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div>
      <FilterBar filters={filters} onChange={handleFiltersChange} total={meta.total} loading={loading} />

      <div className="page">
        <div className="container">

          {/* Header row */}
          <div style={S.headerRow}>
            <div style={S.pills}>
              {filters.category && <Pill label={filters.category} onRemove={() => handleFiltersChange({ ...filters, category: '', page: 1 })} />}
              {filters.listingType && <Pill label={filters.listingType === 'sell' ? 'For Sale' : filters.listingType === 'rent' ? 'For Rent' : 'Both'} onRemove={() => handleFiltersChange({ ...filters, listingType: '', page: 1 })} />}
              {filters.condition && <Pill label={filters.condition} onRemove={() => handleFiltersChange({ ...filters, condition: '', page: 1 })} />}
              {filters.college && <Pill label={filters.college} onRemove={() => handleFiltersChange({ ...filters, college: '', page: 1 })} />}
              {(filters.minPrice || filters.maxPrice) && (
                <Pill
                  label={`₹${filters.minPrice || '0'} – ${filters.maxPrice ? '₹' + Number(filters.maxPrice).toLocaleString('en-IN') : '∞'}`}
                  onRemove={() => handleFiltersChange({ ...filters, minPrice: '', maxPrice: '', page: 1 })}
                />
              )}
            </div>
            <div style={S.viewToggle}>
              <button style={{ ...S.viewBtn, ...(viewMode === 'grid' ? S.viewBtnOn : {}) }} onClick={() => setViewMode('grid')}>▦</button>
              <button style={{ ...S.viewBtn, ...(viewMode === 'list' ? S.viewBtnOn : {}) }} onClick={() => setViewMode('list')}>☰</button>
            </div>
          </div>

          <ListingGrid
            listings={listings}
            loading={loading}
            cols={viewMode === 'list' ? 1 : 3}
            skeletonCount={LIMIT}
            emptyIcon="🔍"
            emptyTitle="No listings match your filters"
            emptyMsg="Try adjusting your search or clearing some filters."
          />

          {!loading && (
            <Pagination currentPage={meta.currentPage} totalPages={meta.totalPages} onPageChange={handlePage} />
          )}

        </div>
      </div>
    </div>
  );
}

function Pill({ label, onRemove }) {
  return (
    <span style={S.pill}>
      {label}
      <button style={S.pillX} onClick={onRemove}>✕</button>
    </span>
  );
}

const S = {
  headerRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 0 12px', gap: 12, flexWrap: 'wrap' },
  pills: { display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' },
  pill: { display: 'inline-flex', alignItems: 'center', gap: 5, background: '#1A1A2E', color: '#FFF', padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600 },
  pillX: { background: 'none', border: 'none', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontSize: 11, padding: 0, lineHeight: 1 },
  viewToggle: { display: 'flex', gap: 4 },
  viewBtn: { width: 34, height: 34, borderRadius: 8, border: '1px solid #E8E8F0', background: '#FFF', color: '#8B8DA0', cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .15s' },
  viewBtnOn: { background: '#1A1A2E', color: '#FFF', borderColor: '#1A1A2E' },
};
