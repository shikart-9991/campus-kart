import React from 'react';

export default function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  // Build page number array with ellipsis
  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 || i === totalPages ||
      (i >= currentPage - 1 && i <= currentPage + 1)
    ) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== '…') {
      pages.push('…');
    }
  }

  return (
    <div style={S.wrap}>
      <button
        style={{ ...S.btn, ...(currentPage === 1 ? S.btnDisabled : {}) }}
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        ← Prev
      </button>

      {pages.map((p, i) =>
        p === '…' ? (
          <span key={`ellipsis-${i}`} style={S.ellipsis}>…</span>
        ) : (
          <button
            key={p}
            style={{ ...S.btn, ...(p === currentPage ? S.btnActive : {}) }}
            onClick={() => onPageChange(p)}
          >
            {p}
          </button>
        )
      )}

      <button
        style={{ ...S.btn, ...(currentPage === totalPages ? S.btnDisabled : {}) }}
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
      >
        Next →
      </button>
    </div>
  );
}

const S = {
  wrap: {
    display: 'flex', gap: 6, alignItems: 'center',
    justifyContent: 'center', padding: '32px 0 16px',
  },
  btn: {
    minWidth: 36, height: 36, padding: '0 12px',
    border: '1px solid #E8E8F0', borderRadius: 8,
    background: '#FFFFFF', color: '#1A1A2E',
    fontSize: 13, fontWeight: 500, cursor: 'pointer',
    fontFamily: "'DM Sans',sans-serif", transition: 'all .15s',
  },
  btnActive: {
    background: '#1A1A2E', color: '#FFFFFF',
    borderColor: '#1A1A2E', fontWeight: 700,
  },
  btnDisabled: {
    opacity: 0.35, cursor: 'not-allowed',
  },
  ellipsis: {
    color: '#8B8DA0', fontSize: 14, padding: '0 4px',
  },
};
