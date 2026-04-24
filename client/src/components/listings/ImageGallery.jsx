import React, { useState } from 'react';
import { getCategoryIcon } from '../../utils/constants';

export default function ImageGallery({ images, category }) {
  const [active, setActive] = useState(0);
  const icon = getCategoryIcon(category);
  const hasImages = images && images.length > 0;

  return (
    <div style={S.wrap}>
      {/* Main image */}
      <div style={S.main}>
        {hasImages ? (
          <img
            src={images[active].url}
            alt={`listing-${active}`}
            style={S.mainImg}
          />
        ) : (
          <div style={S.placeholder}>{icon}</div>
        )}
      </div>

      {/* Thumbnails — only show if more than 1 image */}
      {hasImages && images.length > 1 && (
        <div style={S.thumbRow}>
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              style={{
                ...S.thumb,
                ...(i === active ? S.thumbActive : {}),
              }}
            >
              <img
                src={img.url}
                alt={`thumb-${i}`}
                style={S.thumbImg}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const S = {
  wrap: {
    background: '#FFFFFF',
    border: '1px solid #E8E8F0',
    borderRadius: 16,
    overflow: 'hidden',
  },
  main: {
    height: 340,
    background: '#F0F0F8',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  mainImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  },
  placeholder: {
    fontSize: 72,
    opacity: 0.35,
  },
  thumbRow: {
    display: 'flex',
    gap: 8,
    padding: 12,
    overflowX: 'auto',
  },
  thumb: {
    width: 64,
    height: 54,
    border: '2px solid transparent',
    borderRadius: 8,
    overflow: 'hidden',
    cursor: 'pointer',
    background: '#F0F0F8',
    padding: 0,
    flexShrink: 0,
    transition: 'border-color .15s',
  },
  thumbActive: {
    borderColor: '#F5A623',
  },
  thumbImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  },
};
