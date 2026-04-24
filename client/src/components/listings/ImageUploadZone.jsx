import React, { useRef, useState } from 'react';

const MAX_FILES = 6;
const MAX_MB    = 5;

export default function ImageUploadZone({ images, onChange }) {
  const inputRef   = useRef(null);
  const [dragging, setDragging] = useState(false);

  const processFiles = (fileList) => {
    const valid = Array.from(fileList).filter((f) => {
      if (!f.type.startsWith('image/')) return false;
      if (f.size > MAX_MB * 1024 * 1024) return false;
      return true;
    });
    const remaining = MAX_FILES - images.length;
    const toAdd = valid.slice(0, remaining).map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      id: `${Date.now()}-${Math.random()}`,
    }));
    onChange([...images, ...toAdd]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    processFiles(e.dataTransfer.files);
  };

  const handleRemove = (id) => {
    const updated = images.filter((img) => img.id !== id);
    // Revoke blob URL to free memory
    const removed = images.find((img) => img.id === id);
    if (removed?.preview?.startsWith('blob:')) URL.revokeObjectURL(removed.preview);
    onChange(updated);
  };

  const handleMoveLeft = (i) => {
    if (i === 0) return;
    const arr = [...images];
    [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
    onChange(arr);
  };

  return (
    <div>
      {/* Preview grid */}
      {images.length > 0 && (
        <div style={S.previewGrid}>
          {images.map((img, i) => (
            <div key={img.id} style={{ ...S.previewItem, ...(i === 0 ? S.previewMain : {}) }}>
              <img src={img.preview || img.url} alt="" style={S.previewImg} />
              {i === 0 && <div style={S.mainBadge}>Cover</div>}
              <div style={S.previewActions}>
                {i > 0 && (
                  <button style={S.previewBtn} onClick={() => handleMoveLeft(i)} title="Set as cover">
                    ←
                  </button>
                )}
                <button style={{ ...S.previewBtn, ...S.previewBtnRemove }} onClick={() => handleRemove(img.id)} title="Remove">
                  ✕
                </button>
              </div>
            </div>
          ))}
          {/* Add more slot */}
          {images.length < MAX_FILES && (
            <button style={S.addMore} onClick={() => inputRef.current.click()}>
              <span style={{ fontSize: 22, color: '#8B8DA0' }}>+</span>
              <span style={{ fontSize: 11, color: '#8B8DA0', marginTop: 4 }}>Add more</span>
            </button>
          )}
        </div>
      )}

      {/* Drop zone — only shown when no images yet */}
      {images.length === 0 && (
        <div
          style={{ ...S.dropZone, ...(dragging ? S.dropZoneDragging : {}) }}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current.click()}
        >
          <div style={S.dropIcon}>📸</div>
          <div style={S.dropTitle}>
            {dragging ? 'Drop images here' : 'Drag & drop photos here'}
          </div>
          <div style={S.dropSub}>
            PNG, JPG, WEBP up to {MAX_MB}MB each · Max {MAX_FILES} photos
          </div>
          <button type="button" className="btn btn-outline btn-sm" style={{ marginTop: 12 }}>
            Browse Files
          </button>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        style={{ display: 'none' }}
        onChange={(e) => { processFiles(e.target.files); e.target.value = ''; }}
      />

      <p style={S.hint}>
        First image is the cover. Click ← on a photo to move it to cover. Max {MAX_FILES} photos.
      </p>
    </div>
  );
}

const S = {
  previewGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 8,
    marginBottom: 8,
  },
  previewItem: {
    position: 'relative',
    aspectRatio: '1',
    borderRadius: 8,
    overflow: 'hidden',
    border: '1px solid #E8E8F0',
    background: '#F0F0F8',
  },
  previewMain: {
    border: '2px solid #F5A623',
  },
  previewImg: {
    width: '100%', height: '100%', objectFit: 'cover', display: 'block',
  },
  mainBadge: {
    position: 'absolute', top: 5, left: 5,
    background: '#F5A623', color: '#1A1A2E',
    fontSize: 9, fontWeight: 800, padding: '2px 6px',
    borderRadius: 4, textTransform: 'uppercase', letterSpacing: '0.5px',
  },
  previewActions: {
    position: 'absolute', top: 4, right: 4,
    display: 'flex', gap: 4,
  },
  previewBtn: {
    width: 22, height: 22, borderRadius: 4,
    border: 'none', background: 'rgba(255,255,255,0.9)',
    fontSize: 11, cursor: 'pointer', display: 'flex',
    alignItems: 'center', justifyContent: 'center', color: '#4B4D6B',
    fontWeight: 700,
  },
  previewBtnRemove: { color: '#EF4444' },
  addMore: {
    aspectRatio: '1',
    border: '1.5px dashed #E8E8F0', borderRadius: 8,
    background: '#FAFAFA', cursor: 'pointer',
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center', gap: 2,
    transition: 'border-color .15s',
  },
  dropZone: {
    border: '2px dashed #E8E8F0',
    borderRadius: 12, padding: '36px 24px',
    textAlign: 'center', cursor: 'pointer',
    transition: 'all .15s', background: '#FAFAFA',
  },
  dropZoneDragging: {
    borderColor: '#F5A623',
    background: 'rgba(245,166,35,0.04)',
  },
  dropIcon: { fontSize: 32, marginBottom: 10 },
  dropTitle: { fontSize: 14, fontWeight: 600, color: '#4B4D6B', marginBottom: 4 },
  dropSub:   { fontSize: 12, color: '#8B8DA0' },
  hint: { fontSize: 11, color: '#8B8DA0', marginTop: 6 },
};
