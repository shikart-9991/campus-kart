import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { formatPrice, getCategoryIcon, timeAgo } from '../../utils/constants';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function ListingCard({ listing, onWishlistToggle }) {
  const { isAuthenticated, user } = useAuth();
  const isSaved = user?.wishlist?.includes(listing._id);

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.error('Log in to save listings');
      return;
    }
    try {
      const { data } = await api.post(`/listings/${listing._id}/wishlist`);
      if (onWishlistToggle) onWishlistToggle(listing._id, data.saved);
      toast.success(data.saved ? 'Saved to wishlist' : 'Removed from wishlist');
    } catch {
      toast.error('Could not update wishlist');
    }
  };

  const mainImage = listing.images?.[0]?.url;
  const icon = getCategoryIcon(listing.category);

  const priceLabel = () => {
    if (listing.listingType === 'sell')
      return formatPrice(listing.price);
    if (listing.listingType === 'rent')
      return formatPrice(listing.rentPrice, listing.rentPeriod);
    return `${formatPrice(listing.price)} · ${formatPrice(listing.rentPrice, listing.rentPeriod)}`;
  };

  return (
    <Link to={`/listing/${listing._id}`} style={{ textDecoration: 'none' }}>
      <div className="card card-hover" style={styles.card}>
        {/* Image */}
        <div style={styles.imgWrap}>
          {mainImage ? (
            <img src={mainImage} alt={listing.title} style={styles.img} />
          ) : (
            <div style={styles.placeholder}>{icon}</div>
          )}

          {/* Wishlist button */}
          <button
            onClick={handleWishlist}
            style={{ ...styles.wishBtn, ...(isSaved ? styles.wishBtnActive : {}) }}
            title={isSaved ? 'Remove from wishlist' : 'Save'}
          >
            {isSaved ? '♥' : '♡'}
          </button>

          {/* Type badge */}
          <span style={styles.typeBadge(listing.listingType)}>
            {listing.listingType === 'sell' ? '● Sale'
              : listing.listingType === 'rent' ? '⏱ Rent'
              : '⇄ Both'}
          </span>
        </div>

        {/* Body */}
        <div style={styles.body}>
          <div style={styles.metaRow}>
            <span style={styles.category}>{icon} {listing.category}</span>
            <span style={styles.time}>{timeAgo(listing.createdAt)}</span>
          </div>

          <div style={styles.title} title={listing.title}>
            {listing.title}
          </div>

          <div style={styles.college}>{listing.college}</div>

          <div style={styles.footer}>
            <div style={styles.price}>{priceLabel()}</div>
            {listing.isNegotiable && (
              <span style={styles.neg}>Negotiable</span>
            )}
          </div>

          {/* Condition */}
          <div style={styles.condRow}>
            <span className={`badge badge-${listing.condition === 'New' ? 'new' : 'used'}`}>
              {listing.condition}
            </span>
            {listing.views > 0 && (
              <span style={styles.views}>👁 {listing.views}</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

const styles = {
  card: { cursor: 'pointer' },
  imgWrap: {
    position: 'relative',
    height: 168,
    background: '#F0F0F8',
    overflow: 'hidden',
  },
  img: {
    width: '100%', height: '100%', objectFit: 'cover', display: 'block',
  },
  placeholder: {
    width: '100%', height: '100%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 40, background: 'linear-gradient(135deg,#EEEEF8,#E0E0F0)',
  },
  wishBtn: {
    position: 'absolute', top: 8, right: 8,
    width: 30, height: 30, borderRadius: '50%',
    background: 'rgba(255,255,255,0.9)', border: 'none',
    fontSize: 15, cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: '#8B8DA0', transition: 'all .15s',
  },
  wishBtnActive: { color: '#EF4444', background: '#FFF5F5' },
  typeBadge: (type) => ({
    position: 'absolute', bottom: 8, left: 8,
    padding: '3px 8px', borderRadius: 20, fontSize: 10, fontWeight: 700,
    background: type === 'rent'
      ? 'rgba(245,166,35,0.9)'
      : type === 'sell'
      ? 'rgba(34,197,94,0.85)'
      : 'rgba(59,130,246,0.85)',
    color: type === 'rent' ? '#1A1A2E' : '#fff',
    backdropFilter: 'blur(4px)',
  }),
  body: { padding: '12px 14px 14px' },
  metaRow: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 6,
  },
  category: { fontSize: 11, color: '#8B8DA0', fontWeight: 500 },
  time:     { fontSize: 11, color: '#8B8DA0' },
  title: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700, fontSize: 14, color: '#1A1A2E',
    marginBottom: 3, lineHeight: 1.3,
    overflow: 'hidden', textOverflow: 'ellipsis',
    display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
  },
  college: { fontSize: 11, color: '#8B8DA0', marginBottom: 10 },
  footer: {
    display: 'flex', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 8,
  },
  price: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700, fontSize: 16, color: '#1A1A2E',
  },
  neg: {
    fontSize: 10, fontWeight: 600, color: '#E8940F',
    background: 'rgba(245,166,35,0.1)', padding: '2px 6px', borderRadius: 4,
  },
  condRow: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  },
  views: { fontSize: 11, color: '#8B8DA0' },
};
