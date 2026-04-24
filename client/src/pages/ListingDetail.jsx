import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useListing, useListings } from '../hooks/useData';
import ImageGallery from '../components/listings/ImageGallery';
import OrderModal from '../components/listings/OrderModal';
import ListingGrid from '../components/listings/ListingGrid';
import api from '../utils/api';
import { formatPrice, getCategoryIcon, timeAgo } from '../utils/constants';
import toast from 'react-hot-toast';

export default function ListingDetail() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { listing, loading, setListing } = useListing(id);

  const [orderMode, setOrderMode] = useState(null); // 'buy' | 'rent' | null
  const [isSaved, setIsSaved]     = useState(false);

  // Related listings — same category, exclude this one
  const { listings: related, loading: relLoading } = useListings(
    listing ? { category: listing.category, limit: 3, status: 'active' } : {}
  );
  const relatedFiltered = related.filter((l) => l._id !== id);

  // Sync wishlist state
  useEffect(() => {
    if (user && listing) {
      setIsSaved(user.wishlist?.includes(listing._id) ?? false);
    }
  }, [user, listing]);

  const handleWishlist = async () => {
    if (!isAuthenticated) { toast.error('Log in to save listings'); return; }
    try {
      const { data } = await api.post(`/listings/${listing._id}/wishlist`);
      setIsSaved(data.saved);
      toast.success(data.saved ? 'Saved to wishlist' : 'Removed from wishlist');
    } catch { toast.error('Could not update wishlist'); }
  };

  const handleOrderSuccess = (order) => {
    setOrderMode(null);
    setListing((l) => ({ ...l, status: 'pending' }));
    navigate('/profile');
  };

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div className="loading-page"><div className="spinner" /></div>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="page">
        <div className="container">
          <div className="empty-state" style={{ paddingTop: 80 }}>
            <div className="empty-state-icon">📦</div>
            <h3>Listing not found</h3>
            <p>It may have been removed or sold.</p>
            <Link to="/browse" className="btn btn-navy" style={{ marginTop: 20 }}>Browse Listings</Link>
          </div>
        </div>
      </div>
    );
  }

  const isOwnListing = user?._id === listing.seller?._id;
  const isAvailable  = listing.status === 'active';
  const canBuy       = isAvailable && (listing.listingType === 'sell' || listing.listingType === 'both');
  const canRent      = isAvailable && (listing.listingType === 'rent' || listing.listingType === 'both');

  const sellerInitials = listing.seller
    ? `${listing.seller.firstName?.[0] ?? ''}${listing.seller.lastName?.[0] ?? ''}`.toUpperCase()
    : '??';

  const starRating = (r) => '★'.repeat(Math.round(r || 0)) + '☆'.repeat(5 - Math.round(r || 0));

  return (
    <div className="page">
      <div className="container">

        {/* Breadcrumb */}
        <nav style={S.breadcrumb}>
          <Link to="/" style={S.breadLink}>Home</Link> /
          <Link to="/browse" style={S.breadLink}>Browse</Link> /
          <Link to={`/browse?category=${encodeURIComponent(listing.category)}`} style={S.breadLink}>
            {listing.category}
          </Link> /
          <span style={{ color: '#1A1A2E' }}>{listing.title}</span>
        </nav>

        <div style={S.layout}>
          {/* ── Left column ── */}
          <div style={S.left}>
            <ImageGallery images={listing.images} category={listing.category} />

            {/* Description */}
            <div style={S.section}>
              <h3 style={S.sectionTitle}>Description</h3>
              <p style={S.description}>{listing.description}</p>
              {listing.tags?.length > 0 && (
                <div style={S.tagRow}>
                  {listing.tags.map((t) => (
                    <span key={t} className="tag">{t}</span>
                  ))}
                </div>
              )}
            </div>

            {/* Seller info (mobile — also shown in sidebar on desktop) */}
            <div style={{ ...S.section, display: 'none' }} className="seller-mobile">
              <SellerCard seller={listing.seller} sellerInitials={sellerInitials} starRating={starRating} />
            </div>
          </div>

          {/* ── Right column / Action card ── */}
          <div style={S.right}>
            <div style={S.actionCard}>
              {/* Badges */}
              <div style={S.badgeRow}>
                <span className={`badge badge-${listing.listingType === 'sell' ? 'sell' : listing.listingType === 'rent' ? 'rent' : 'new'}`}>
                  {listing.listingType === 'sell' ? '● For Sale'
                    : listing.listingType === 'rent' ? '⏱ For Rent'
                    : '⇄ Buy or Rent'}
                </span>
                <span className={`badge badge-${listing.condition === 'New' ? 'new' : 'used'}`}>
                  {listing.condition}
                </span>
                {listing.status !== 'active' && (
                  <span className={`badge badge-${listing.status}`} style={{ marginLeft: 'auto', textTransform: 'capitalize' }}>
                    {listing.status}
                  </span>
                )}
              </div>

              {/* Title + price */}
              <h1 style={S.title}>{listing.title}</h1>

              {canBuy && (
                <div style={S.priceRow}>
                  <span className="price price-lg">{formatPrice(listing.price)}</span>
                  {listing.isNegotiable && <span style={S.neg}>Negotiable</span>}
                </div>
              )}
              {canRent && (
                <div style={{ marginBottom: canBuy ? 0 : 8 }}>
                  <span style={S.rentPrice}>
                    {formatPrice(listing.rentPrice, listing.rentPeriod)}
                  </span>
                </div>
              )}

              {/* Meta row */}
              <div style={S.metaGrid}>
                <MetaItem icon="📍" label="Location" value={listing.college} />
                <MetaItem icon="🕐" label="Listed"   value={timeAgo(listing.createdAt)} />
                <MetaItem icon="👁"  label="Views"    value={listing.views} />
                <MetaItem icon="📦" label="Category" value={listing.category} />
              </div>

              {/* Seller card */}
              <SellerCard seller={listing.seller} sellerInitials={sellerInitials} starRating={starRating} />

              {/* Action buttons */}
              {!isOwnListing ? (
                <div style={S.actions}>
                  {canBuy && (
                    <button
                      className="btn btn-amber btn-lg btn-full"
                      onClick={() => isAuthenticated ? setOrderMode('buy') : navigate('/login')}
                      disabled={!isAvailable}
                    >
                      💳 Buy Now — {formatPrice(listing.price)}
                    </button>
                  )}
                  {canRent && (
                    <button
                      className="btn btn-navy btn-lg btn-full"
                      onClick={() => isAuthenticated ? setOrderMode('rent') : navigate('/login')}
                      disabled={!isAvailable}
                    >
                      ⏱ Rent This Item
                    </button>
                  )}
                  {!isAvailable && (
                    <div style={S.unavailableMsg}>
                      This listing is no longer available
                    </div>
                  )}
                  <div style={S.secondaryActions}>
                    <button
                      className={`btn btn-outline`}
                      onClick={handleWishlist}
                      style={{ flex: 1 }}
                    >
                      {isSaved ? '♥ Saved' : '♡ Save'}
                    </button>
                    <Link
                      to={`/user/${listing.seller?._id}`}
                      className="btn btn-outline"
                      style={{ flex: 1, textAlign: 'center' }}
                    >
                      👤 View Profile
                    </Link>
                  </div>
                </div>
              ) : (
                <div style={S.actions}>
                  <Link
                    to={`/listing/${listing._id}/edit`}
                    className="btn btn-navy btn-lg btn-full"
                  >
                    ✏️ Edit Listing
                  </Link>
                  <div style={{ fontSize: 12, color: '#8B8DA0', textAlign: 'center', marginTop: 8 }}>
                    This is your listing
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related listings */}
        {relatedFiltered.length > 0 && (
          <section className="section" style={{ paddingTop: 0 }}>
            <div className="sec-head">
              <h2 className="sec-title">Similar Listings</h2>
              <Link to={`/browse?category=${encodeURIComponent(listing.category)}`} className="sec-link">
                See all in {listing.category} →
              </Link>
            </div>
            <ListingGrid listings={relatedFiltered} loading={relLoading} cols={3} skeletonCount={3} />
          </section>
        )}
      </div>

      {/* Order modal */}
      {orderMode && (
        <OrderModal
          listing={listing}
          mode={orderMode}
          onClose={() => setOrderMode(null)}
          onSuccess={handleOrderSuccess}
        />
      )}
    </div>
  );
}

/* ── Sub-components ── */
function SellerCard({ seller, sellerInitials, starRating }) {
  if (!seller) return null;
  return (
    <div style={S.sellerBox}>
      <div className="avatar avatar-md" style={{ background: '#F5A623', flexShrink: 0 }}>
        {seller.avatar
          ? <img src={seller.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
          : sellerInitials}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 700, fontSize: 14, color: '#1A1A2E' }}>
          {seller.firstName} {seller.lastName}
        </div>
        <div style={{ fontSize: 12, color: '#8B8DA0' }}>
          {seller.college}
          {seller.totalReviews > 0 && (
            <span style={{ marginLeft: 8, color: '#F5A623' }}>
              {starRating(seller.rating)} ({seller.totalReviews})
            </span>
          )}
        </div>
      </div>
      <Link to={`/user/${seller._id}`} className="btn btn-outline btn-sm">Profile</Link>
    </div>
  );
}

function MetaItem({ icon, label, value }) {
  return (
    <div style={S.metaItem}>
      <div style={S.metaLabel}>{icon} {label}</div>
      <div style={S.metaValue}>{value}</div>
    </div>
  );
}

/* ── Styles ── */
const S = {
  breadcrumb: { padding: '16px 0 0', fontSize: 12, color: '#8B8DA0', display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' },
  breadLink: { color: '#8B8DA0', textDecoration: 'none', transition: 'color .15s' },
  layout: { display: 'grid', gridTemplateColumns: '1fr 360px', gap: 24, padding: '16px 0 32px' },
  left: { display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 },
  right: {},
  section: { background: '#FFFFFF', border: '1px solid #E8E8F0', borderRadius: 16, padding: 20 },
  sectionTitle: { fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 15, marginBottom: 12, color: '#1A1A2E' },
  description: { fontSize: 14, color: '#4B4D6B', lineHeight: 1.75 },
  tagRow: { display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 12 },
  actionCard: { background: '#FFFFFF', border: '1px solid #E8E8F0', borderRadius: 16, padding: 20, position: 'sticky', top: 72 },
  badgeRow: { display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' },
  title: { fontFamily: "'Syne',sans-serif", fontSize: 20, fontWeight: 800, color: '#1A1A2E', marginBottom: 10, lineHeight: 1.25 },
  priceRow: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 },
  neg: { fontSize: 11, fontWeight: 600, color: '#E8940F', background: 'rgba(245,166,35,0.1)', padding: '2px 8px', borderRadius: 4 },
  rentPrice: { fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 15, color: '#E8940F' },
  metaGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, margin: '14px 0' },
  metaItem: { background: '#F8F8FC', borderRadius: 8, padding: '8px 10px' },
  metaLabel: { fontSize: 10, color: '#8B8DA0', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 3 },
  metaValue: { fontSize: 12, fontWeight: 600, color: '#1A1A2E' },
  sellerBox: { display: 'flex', alignItems: 'center', gap: 10, background: '#F8F8FC', borderRadius: 10, padding: 12, marginBottom: 14 },
  actions: { display: 'flex', flexDirection: 'column', gap: 8 },
  secondaryActions: { display: 'flex', gap: 8 },
  unavailableMsg: { textAlign: 'center', fontSize: 13, color: '#8B8DA0', padding: '8px 0', fontWeight: 500 },
};
