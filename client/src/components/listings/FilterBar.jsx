import React from 'react';
import { CATEGORIES, SORT_OPTIONS, COLLEGES, PRICE_RANGES } from '../../utils/constants';

export default function FilterBar({ filters, onChange, total, loading }) {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value, page: 1 });
  const toggle = (key, val) =>
    onChange({ ...filters, [key]: filters[key] === val ? '' : val, page: 1 });

  const activeCount = [
    filters.category, filters.listingType, filters.condition,
    filters.college, filters.minPrice || filters.maxPrice,
  ].filter(Boolean).length;

  const clearAll = () =>
    onChange({ search: filters.search, sort: filters.sort, page: 1 });

  return (
    <div style={S.wrap}>
      <div style={S.row}>

        {/* Search */}
        <div style={S.searchWrap}>
          <span style={S.searchIcon}>🔍</span>
          <input
            style={S.searchInput}
            placeholder="Search listings…"
            value={filters.search}
            onChange={set('search')}
          />
          {filters.search && (
            <button style={S.clearBtn} onClick={() => onChange({ ...filters, search: '', page: 1 })}>
              ✕
            </button>
          )}
        </div>

        {/* Category */}
        <select style={S.select} value={filters.category} onChange={set('category')}>
          <option value="">All Categories</option>
          {CATEGORIES.map(({ label }) => (
            <option key={label} value={label}>{label}</option>
          ))}
        </select>

        {/* Type */}
        <select style={S.select} value={filters.listingType} onChange={set('listingType')}>
          <option value="">Buy &amp; Rent</option>
          <option value="sell">For Sale</option>
          <option value="rent">For Rent</option>
          <option value="both">Both</option>
        </select>

        {/* College */}
        <select style={S.select} value={filters.college} onChange={set('college')}>
          <option value="">All Colleges</option>
          {COLLEGES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>

        {/* Sort */}
        <select style={S.select} value={filters.sort} onChange={set('sort')}>
          {SORT_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>

        {/* Clear */}
        {activeCount > 0 && (
          <button style={S.clearAll} onClick={clearAll}>
            Clear {activeCount} filter{activeCount > 1 ? 's' : ''}
          </button>
        )}
      </div>

      {/* Price range chips + condition chips */}
      <div style={S.chipRow}>
        <span style={S.chipLabel}>Price:</span>
        {PRICE_RANGES.map(({ label, min, max }) => {
          const active =
            String(filters.minPrice || '') === String(min) &&
            String(filters.maxPrice  || '') === String(max ?? '');
          return (
            <button
              key={label}
              className={`chip chip-filter ${active ? 'active' : ''}`}
              onClick={() =>
                onChange({
                  ...filters,
                  minPrice: active ? '' : min,
                  maxPrice: active ? '' : (max ?? ''),
                  page: 1,
                })
              }
            >
              {label}
            </button>
          );
        })}

        <span style={{ ...S.chipLabel, marginLeft: 16 }}>Condition:</span>
        {['New', 'Used - Like New', 'Used - Good', 'Used - Fair'].map((c) => (
          <button
            key={c}
            className={`chip chip-filter ${filters.condition === c ? 'active' : ''}`}
            onClick={() => toggle('condition', c)}
          >
            {c}
          </button>
        ))}

        {/* Result count */}
        <span style={S.resultCount}>
          {loading ? 'Loading…' : `${total} result${total !== 1 ? 's' : ''}`}
        </span>
      </div>
    </div>
  );
}

const S = {
  wrap: {
    background: '#FFFFFF',
    borderBottom: '1px solid #E8E8F0',
    padding: '12px 24px 10px',
    position: 'sticky',
    top: 56,
    zIndex: 90,
  },
  row: {
    display: 'flex',
    gap: 8,
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  searchWrap: {
    display: 'flex',
    alignItems: 'center',
    background: '#F8F8FC',
    border: '1px solid #E8E8F0',
    borderRadius: 8,
    padding: '0 10px',
    flex: '1 1 220px',
    minWidth: 0,
    height: 36,
  },
  searchIcon: { fontSize: 13, color: '#8B8DA0', marginRight: 6, flexShrink: 0 },
  searchInput: {
    flex: 1, border: 'none', background: 'transparent',
    outline: 'none', fontSize: 13, color: '#1A1A2E',
    fontFamily: "'DM Sans',sans-serif", minWidth: 0,
  },
  clearBtn: {
    border: 'none', background: 'none', cursor: 'pointer',
    color: '#8B8DA0', fontSize: 12, padding: '0 2px', flexShrink: 0,
  },
  select: {
    padding: '0 10px', height: 36,
    border: '1px solid #E8E8F0', borderRadius: 8,
    fontSize: 12, color: '#4B4D6B',
    fontFamily: "'DM Sans',sans-serif",
    background: '#FFFFFF', outline: 'none', cursor: 'pointer',
  },
  clearAll: {
    padding: '0 12px', height: 36,
    border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8,
    fontSize: 12, color: '#EF4444', background: 'transparent',
    cursor: 'pointer', fontFamily: "'DM Sans',sans-serif", fontWeight: 600,
    whiteSpace: 'nowrap',
  },
  chipRow: {
    display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap',
  },
  chipLabel: {
    fontSize: 11, fontWeight: 700, color: '#8B8DA0',
    textTransform: 'uppercase', letterSpacing: '0.5px', flexShrink: 0,
  },
  resultCount: {
    marginLeft: 'auto', fontSize: 12,
    color: '#8B8DA0', fontWeight: 500, whiteSpace: 'nowrap',
  },
};
