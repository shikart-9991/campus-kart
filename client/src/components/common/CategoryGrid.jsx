import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CATEGORIES } from '../../utils/constants';

export default function CategoryGrid({ activeCategory, onSelect }) {
  const navigate = useNavigate();

  const handleClick = (label) => {
    if (onSelect) {
      onSelect(label);
    } else {
      navigate(`/browse?category=${encodeURIComponent(label)}`);
    }
  };

  return (
    <div style={styles.grid}>
      {CATEGORIES.map(({ label, icon }) => {
        const active = activeCategory === label;
        return (
          <button
            key={label}
            onClick={() => handleClick(label)}
            style={{
              ...styles.item,
              ...(active ? styles.itemActive : {}),
            }}
            onMouseEnter={(e) => {
              if (!active) {
                e.currentTarget.style.borderColor = '#F5A623';
                e.currentTarget.style.background = 'rgba(245,166,35,0.04)';
              }
            }}
            onMouseLeave={(e) => {
              if (!active) {
                e.currentTarget.style.borderColor = '#E8E8F0';
                e.currentTarget.style.background = '#FFFFFF';
              }
            }}
          >
            <span style={styles.icon}>{icon}</span>
            <span style={{ ...styles.label, ...(active ? styles.labelActive : {}) }}>
              {label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

const styles = {
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(5, 1fr)',
    gap: 10,
  },
  item: {
    background: '#FFFFFF',
    border: '1px solid #E8E8F0',
    borderRadius: 10,
    padding: '14px 8px',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all .18s',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 6,
  },
  itemActive: {
    borderColor: '#F5A623',
    background: 'rgba(245,166,35,0.06)',
    boxShadow: '0 0 0 3px rgba(245,166,35,0.12)',
  },
  icon: { fontSize: 24 },
  label: {
    fontSize: 11,
    fontWeight: 600,
    color: '#4B4D6B',
    lineHeight: 1.3,
  },
  labelActive: { color: '#E8940F' },
};
