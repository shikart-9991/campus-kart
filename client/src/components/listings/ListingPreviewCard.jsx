import React from 'react';
import { formatPrice, getCategoryIcon } from '../../utils/constants';

export default function ListingPreviewCard({ form, images }) {
  const icon       = getCategoryIcon(form.category);
  const coverImage = images[0]?.preview || images[0]?.url;
  const showPrice  = form.listingType === 'sell' || form.listingType === 'both';
  const showRent   = form.listingType === 'rent' || form.listingType === 'both';

  const priceLabel = () => {
    const parts = [];
    if (showPrice && form.price)     parts.push(formatPrice(form.price));
    if (showRent  && form.rentPrice) parts.push(formatPrice(form.rentPrice, form.rentPeriod));
    return parts.join(' · ') || '₹ —';
  };

  return (
    <div>
      <div style={S.label}>Live Preview</div>

      <div style={S.card}>
        {/* Image */}
        <div style={S.imgWrap}>
          {coverImage ? (
            <img src={coverImage} alt="cover" style={S.img} />
          ) : (
            <div style={S.placeholder}>{icon || '📦'}</div>
          )}
          <span style={S.typeBadge(form.listingType)}>
            {form.listingType === 'sell' ? '● Sale'
              : form.listingType === 'rent' ? '⏱ Rent'
              : '⇄ Both'}
          </span>
        </div>

        {/* Body */}
        <div style={S.body}>
          <div style={S.meta}>
            <span style={S.cat}>{icon} {form.category || 'Category'}</span>
          </div>
          <div style={S.title}>
            {form.title || 'Your listing title will appear here…'}
          </div>
          <div style={S.college}>Your College</div>
          <div style={S.footer}>
            <div style={S.price}>{priceLabel()}</div>
            {form.isNegotiable && <span style={S.neg}>Negotiable</span>}
          </div>
          {form.condition && (
            <span className={`badge badge-${form.condition === 'New' ? 'new' : 'used'}`}>
              {form.condition}
            </span>
          )}
        </div>
      </div>

      {/* Tips */}
      <div style={S.tips}>
        <div style={S.tipsTitle}>💡 Tips for more views</div>
        <ul style={S.tipsList}>
          {[
            '4+ photos get 3× more views',
            'Clear title with brand & specs',
            'Mention condition and age',
            'State whats included in box',
          ].map((tip) => (
            <li key={tip} style={S.tip}>
              <span style={{ color: '#F5A623', marginRight: 6 }}>✦</span>{tip}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const S = {
  label: {
    fontSize: 11, fontWeight: 700, color: '#8B8DA0',
    textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 10,
  },
  card: {
    background: '#FFFFFF', border: '1px solid #E8E8F0',
    borderRadius: 14, overflow: 'hidden',
  },
  imgWrap: {
    position: 'relative', height: 160,
    background: 'linear-gradient(135deg,#EEEEF8,#E0E0F0)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden',
  },
  img: { width: '100%', height: '100%', objectFit: 'cover', display: 'block' },
  placeholder: { fontSize: 44, opacity: 0.4 },
  typeBadge: (type) => ({
    position: 'absolute', bottom: 8, left: 8,
    padding: '3px 8px', borderRadius: 20, fontSize: 10, fontWeight: 700,
    background: type === 'rent'
      ? 'rgba(245,166,35,0.9)'
      : type === 'sell' ? 'rgba(34,197,94,0.85)' : 'rgba(59,130,246,0.85)',
    color: type === 'rent' ? '#1A1A2E' : '#fff',
  }),
  body: { padding: '12px 14px 14px' },
  meta: { marginBottom: 4 },
  cat:  { fontSize: 11, color: '#8B8DA0', fontWeight: 500 },
  title: {
    fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 13,
    color: '#1A1A2E', marginBottom: 2, lineHeight: 1.3,
    overflow: 'hidden', textOverflow: 'ellipsis',
    display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
    minHeight: 34,
  },
  college: { fontSize: 11, color: '#8B8DA0', marginBottom: 8 },
  footer:  { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  price:   { fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 15, color: '#1A1A2E' },
  neg:     { fontSize: 10, fontWeight: 600, color: '#E8940F', background: 'rgba(245,166,35,0.1)', padding: '2px 6px', borderRadius: 4 },
  tips: {
    marginTop: 14, background: 'rgba(245,166,35,0.06)',
    border: '1px solid rgba(245,166,35,0.2)', borderRadius: 10, padding: 14,
  },
  tipsTitle: { fontSize: 12, fontWeight: 700, color: '#E8940F', marginBottom: 8 },
  tipsList:  { listStyle: 'none', padding: 0, margin: 0 },
  tip: { fontSize: 12, color: '#4B4D6B', marginBottom: 5, display: 'flex', alignItems: 'flex-start' },
};
