import React from 'react';
import ListingCard from './ListingCard';

/* Skeleton shimmer for loading state */
function SkeletonCard() {
  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <div style={sk.img} />
      <div style={{ padding: '12px 14px 14px' }}>
        <div style={{ ...sk.line, width: '60%', marginBottom: 8 }} />
        <div style={{ ...sk.line, width: '90%', marginBottom: 6 }} />
        <div style={{ ...sk.line, width: '75%', marginBottom: 12 }} />
        <div style={{ ...sk.line, width: '40%' }} />
      </div>
    </div>
  );
}

const sk = {
  img: {
    height: 168, background: 'linear-gradient(90deg,#F0F0F8 25%,#E8E8F4 50%,#F0F0F8 75%)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.4s infinite',
  },
  line: {
    height: 12, borderRadius: 6,
    background: 'linear-gradient(90deg,#F0F0F8 25%,#E8E8F4 50%,#F0F0F8 75%)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.4s infinite',
  },
};

export default function ListingGrid({
  listings,
  loading,
  cols = 3,
  skeletonCount = 6,
  emptyIcon = '📦',
  emptyTitle = 'No listings found',
  emptyMsg = 'Try adjusting your filters.',
  onWishlistToggle,
}) {
  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: `repeat(${cols}, 1fr)`,
    gap: 16,
  };

  if (loading) {
    return (
      <>
        <style>{`
          @keyframes shimmer {
            0%   { background-position: 200% 0; }
            100% { background-position: -200% 0; }
          }
        `}</style>
        <div style={gridStyle}>
          {Array.from({ length: skeletonCount }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </>
    );
  }

  if (!listings.length) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">{emptyIcon}</div>
        <h3>{emptyTitle}</h3>
        <p>{emptyMsg}</p>
      </div>
    );
  }

  return (
    <div style={gridStyle}>
      {listings.map((listing) => (
        <ListingCard
          key={listing._id}
          listing={listing}
          onWishlistToggle={onWishlistToggle}
        />
      ))}
    </div>
  );
}
