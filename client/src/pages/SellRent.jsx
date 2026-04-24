import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ImageUploadZone from '../components/listings/ImageUploadZone';
import ListingPreviewCard from '../components/listings/ListingPreviewCard';
import AIDescriptionButton from '../components/ai/AIDescriptionButton';   // ← NEW
import { CATEGORIES, CONDITIONS, RENT_PERIODS } from '../utils/constants';
import api from '../utils/api';
import toast from 'react-hot-toast';

const INIT = {
  title: '', description: '', category: '', condition: '',
  listingType: 'sell', price: '', rentPrice: '',
  rentPeriod: 'per day', isNegotiable: false, tags: '',
};

const STEPS = ['Type & Photos', 'Item Details', 'Pricing', 'Review & Post'];

export default function SellRent() {
  const { user } = useAuth();
  const navigate  = useNavigate();

  const [step, setStep]       = useState(0);
  const [form, setForm]       = useState(INIT);
  const [images, setImages]   = useState([]);
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [k]: val }));
    setErrors((er) => ({ ...er, [k]: '' }));
  };

  const validateStep = () => {
    const e = {};
    if (step === 0) {
      if (!form.listingType) e.listingType = 'Select a listing type';
    }
    if (step === 1) {
      if (!form.title.trim())       e.title       = 'Title is required';
      if (!form.category)           e.category    = 'Select a category';
      if (!form.condition)          e.condition   = 'Select condition';
      if (!form.description.trim()) e.description = 'Description is required';
    }
    if (step === 2) {
      const needPrice = form.listingType === 'sell' || form.listingType === 'both';
      const needRent  = form.listingType === 'rent' || form.listingType === 'both';
      if (needPrice && !form.price)     e.price     = 'Sale price is required';
      if (needRent  && !form.rentPrice) e.rentPrice = 'Rent price is required';
    }
    setErrors(e);
    return !Object.keys(e).length;
  };

  const next = () => { if (validateStep()) setStep((s) => s + 1); };
  const back = () => setStep((s) => s - 1);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const fd = new FormData();
      const payload = {
        ...form,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean).join(','),
        price:        form.price     || '',
        rentPrice:    form.rentPrice || '',
        isNegotiable: String(form.isNegotiable),
      };
      Object.entries(payload).forEach(([k, v]) => fd.append(k, v));
      images.forEach((img) => { if (img.file) fd.append('images', img.file); });

      const { data } = await api.post('/listings', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Listing published! 🎉');
      navigate(`/listing/${data.listing._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to publish listing');
    } finally {
      setLoading(false);
    }
  };

  const showPrice = form.listingType === 'sell' || form.listingType === 'both';
  const showRent  = form.listingType === 'rent' || form.listingType === 'both';

  return (
    <div className="page">
      <div className="container">
        <div style={S.pageHead}>
          <h1 style={S.pageTitle}>Create a Listing</h1>
          <p style={S.pageSub}>Reach hundreds of students at {user?.college}</p>
        </div>

        {/* Stepper */}
        <div style={S.stepper}>
          {STEPS.map((label, i) => (
            <React.Fragment key={label}>
              <div style={S.stepItem}>
                <div style={{ ...S.stepDot, ...(i <= step ? S.stepDotActive : {}), ...(i < step ? S.stepDotDone : {}) }}>
                  {i < step ? '✓' : i + 1}
                </div>
                <div style={{ ...S.stepLabel, ...(i === step ? S.stepLabelActive : {}) }}>{label}</div>
              </div>
              {i < STEPS.length - 1 && (
                <div style={{ ...S.stepLine, ...(i < step ? S.stepLineActive : {}) }} />
              )}
            </React.Fragment>
          ))}
        </div>

        <div style={S.layout}>
          <div style={S.formCol}>

            {/* STEP 0 */}
            {step === 0 && (
              <div>
                <FormCard title="Listing Type">
                  <div style={S.typeGrid}>
                    {[
                      { v: 'sell', icon: '🏷️', title: 'Sell',     sub: 'One-time sale at a fixed price' },
                      { v: 'rent', icon: '⏱',  title: 'Rent Out', sub: 'Lend for a daily / weekly rate' },
                      { v: 'both', icon: '⇄',  title: 'Both',     sub: 'Offer both options to buyers'  },
                    ].map(({ v, icon, title, sub }) => (
                      <button key={v} type="button"
                        style={{ ...S.typeCard, ...(form.listingType === v ? S.typeCardOn : {}) }}
                        onClick={() => setForm((f) => ({ ...f, listingType: v }))}>
                        <div style={S.typeIcon}>{icon}</div>
                        <div style={S.typeTitle}>{title}</div>
                        <div style={S.typeSub}>{sub}</div>
                      </button>
                    ))}
                  </div>
                  {errors.listingType && <div className="form-error">{errors.listingType}</div>}
                </FormCard>
                <FormCard title="Photos">
                  <ImageUploadZone images={images} onChange={setImages} />
                </FormCard>
              </div>
            )}

            {/* STEP 1 — Item Details with AI button */}
            {step === 1 && (
              <FormCard title="Item Details">
                <div className="form-group">
                  <label className="form-label">Title *</label>
                  <input
                    className={`form-input ${errors.title ? 'error' : ''}`}
                    placeholder="e.g. MacBook Air M1, 8GB/256GB — with charger"
                    value={form.title} onChange={set('title')} maxLength={150}
                  />
                  <div style={S.charCount}>{form.title.length}/150</div>
                  {errors.title && <div className="form-error">{errors.title}</div>}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Category *</label>
                    <select className={`form-input ${errors.category ? 'error' : ''}`}
                      value={form.category} onChange={set('category')}>
                      <option value="">Select category…</option>
                      {CATEGORIES.map(({ label, icon }) => (
                        <option key={label} value={label}>{icon} {label}</option>
                      ))}
                    </select>
                    {errors.category && <div className="form-error">{errors.category}</div>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Condition *</label>
                    <select className={`form-input ${errors.condition ? 'error' : ''}`}
                      value={form.condition} onChange={set('condition')}>
                      <option value="">Select condition…</option>
                      {CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    {errors.condition && <div className="form-error">{errors.condition}</div>}
                  </div>
                </div>

                {/* ── AI Description Section ── */}
                <div className="form-group">
                  <div style={S.descLabelRow}>
                    <label className="form-label" style={{ margin: 0 }}>Description *</label>
                    <AIDescriptionButton
                      title={form.title}
                      category={form.category}
                      condition={form.condition}
                      tags={form.tags}
                      onGenerated={(desc) => {
                        setForm((f) => ({ ...f, description: desc }));
                        setErrors((er) => ({ ...er, description: '' }));
                      }}
                    />
                  </div>

                  {/* AI generated badge */}
                  {form.description && form.description.length > 30 && (
                    <div style={S.aiBadge}>
                      ✨ AI Generated — Review and edit as needed
                    </div>
                  )}

                  <textarea
                    className={`form-input ${errors.description ? 'error' : ''}`}
                    rows={5}
                    placeholder="Describe the item — specs, age, wear, what's included, reason for selling…"
                    value={form.description}
                    onChange={set('description')}
                    maxLength={2000}
                    style={{ resize: 'vertical' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    {errors.description
                      ? <div className="form-error">{errors.description}</div>
                      : <span />}
                    <div style={S.charCount}>{form.description.length}/2000</div>
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">
                    Tags <span style={{ color: '#8B8DA0', fontWeight: 400, textTransform: 'none' }}>
                      (optional — comma separated)
                    </span>
                  </label>
                  <input className="form-input"
                    placeholder="e.g. M1, 8GB, original charger, Apple"
                    value={form.tags} onChange={set('tags')} />
                </div>
              </FormCard>
            )}

            {/* STEP 2 — Pricing */}
            {step === 2 && (
              <FormCard title="Pricing">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {showPrice && (
                    <div className="form-group">
                      <label className="form-label">Sale Price (₹) *</label>
                      <div style={S.rupeeWrap}>
                        <span style={S.rupee}>₹</span>
                        <input className={`form-input ${errors.price ? 'error' : ''}`}
                          type="number" min="0" placeholder="0"
                          value={form.price} onChange={set('price')} style={{ paddingLeft: 28 }} />
                      </div>
                      {errors.price && <div className="form-error">{errors.price}</div>}
                    </div>
                  )}
                  {showRent && (
                    <>
                      <div className="form-group">
                        <label className="form-label">Rent Price (₹) *</label>
                        <div style={S.rupeeWrap}>
                          <span style={S.rupee}>₹</span>
                          <input className={`form-input ${errors.rentPrice ? 'error' : ''}`}
                            type="number" min="0" placeholder="0"
                            value={form.rentPrice} onChange={set('rentPrice')} style={{ paddingLeft: 28 }} />
                        </div>
                        {errors.rentPrice && <div className="form-error">{errors.rentPrice}</div>}
                      </div>
                      <div className="form-group">
                        <label className="form-label">Rent Period</label>
                        <select className="form-input" value={form.rentPeriod} onChange={set('rentPeriod')}>
                          {RENT_PERIODS.map(({ value, label }) => (
                            <option key={value} value={value}>{label}</option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}
                </div>
                <label style={S.checkLabel}>
                  <input type="checkbox" checked={form.isNegotiable} onChange={set('isNegotiable')} style={{ marginRight: 8 }} />
                  Price is negotiable
                </label>
                <div style={S.pricingHint}>
                  <div style={{ fontWeight: 700, fontSize: 12, color: '#E8940F', marginBottom: 4 }}>💰 Pricing tips</div>
                  <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12, color: '#4B4D6B', lineHeight: 1.7 }}>
                    <li>Price 15–20% below market for faster sale</li>
                    <li>Check Browse to see what similar items sell for</li>
                    <li>Mark as negotiable to attract more buyers</li>
                  </ul>
                </div>
              </FormCard>
            )}

            {/* STEP 3 — Review */}
            {step === 3 && (
              <FormCard title="Review Your Listing">
                <div style={S.reviewGrid}>
                  <ReviewRow label="Type"      value={form.listingType} />
                  <ReviewRow label="Title"     value={form.title} />
                  <ReviewRow label="Category"  value={form.category} />
                  <ReviewRow label="Condition" value={form.condition} />
                  {showPrice && <ReviewRow label="Sale Price" value={form.price ? `₹${Number(form.price).toLocaleString('en-IN')}` : '—'} />}
                  {showRent  && <ReviewRow label="Rent Price" value={form.rentPrice ? `₹${Number(form.rentPrice).toLocaleString('en-IN')} ${form.rentPeriod}` : '—'} />}
                  <ReviewRow label="Negotiable" value={form.isNegotiable ? 'Yes' : 'No'} />
                  <ReviewRow label="Photos"    value={`${images.length} photo${images.length !== 1 ? 's' : ''}`} />
                </div>
                <div style={S.reviewDesc}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#8B8DA0', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 6 }}>Description</div>
                  <p style={{ fontSize: 13, color: '#4B4D6B', lineHeight: 1.7 }}>{form.description}</p>
                </div>
              </FormCard>
            )}

            {/* Nav buttons */}
            <div style={S.navRow}>
              {step > 0
                ? <button type="button" className="btn btn-outline btn-lg" onClick={back} disabled={loading}>← Back</button>
                : <div />}
              {step < STEPS.length - 1
                ? <button type="button" className="btn btn-amber btn-lg" onClick={next}>Continue →</button>
                : (
                  <button type="button" className="btn btn-amber btn-lg"
                    onClick={handleSubmit} disabled={loading}
                    style={{ minWidth: 180, justifyContent: 'center' }}>
                    {loading ? 'Publishing…' : '🚀 Publish Listing'}
                  </button>
                )}
            </div>
          </div>

          {/* Preview column */}
          <div style={S.previewCol}>
            <ListingPreviewCard form={form} images={images} />
          </div>
        </div>
      </div>
    </div>
  );
}

function FormCard({ title, children }) {
  return (
    <div style={S.card}>
      <div style={S.cardTitle}>{title}</div>
      {children}
    </div>
  );
}

function ReviewRow({ label, value }) {
  return (
    <div style={S.reviewRow}>
      <span style={S.reviewLabel}>{label}</span>
      <span style={S.reviewValue}>{value || '—'}</span>
    </div>
  );
}

const S = {
  pageHead:       { padding: '28px 0 4px' },
  pageTitle:      { fontFamily: "'Syne',sans-serif", fontSize: 26, fontWeight: 800, color: '#1A1A2E', marginBottom: 4 },
  pageSub:        { fontSize: 14, color: '#8B8DA0' },
  stepper:        { display: 'flex', alignItems: 'center', margin: '20px 0 28px', background: '#FFF', border: '1px solid #E8E8F0', borderRadius: 12, padding: '14px 20px' },
  stepItem:       { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, flexShrink: 0 },
  stepDot:        { width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, border: '2px solid #E8E8F0', background: '#F8F8FC', color: '#8B8DA0', transition: 'all .2s' },
  stepDotActive:  { borderColor: '#F5A623', background: '#F5A623', color: '#1A1A2E' },
  stepDotDone:    { borderColor: '#22C55E', background: '#22C55E', color: '#FFF' },
  stepLabel:      { fontSize: 11, color: '#8B8DA0', fontWeight: 500, whiteSpace: 'nowrap' },
  stepLabelActive:{ color: '#1A1A2E', fontWeight: 700 },
  stepLine:       { flex: 1, height: 2, background: '#E8E8F0', margin: '0 6px', marginBottom: 14, transition: 'background .2s' },
  stepLineActive: { background: '#22C55E' },
  layout:         { display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20, alignItems: 'start', paddingBottom: 48 },
  formCol:        {},
  previewCol:     { position: 'sticky', top: 72 },
  card:           { background: '#FFF', border: '1px solid #E8E8F0', borderRadius: 14, padding: 22, marginBottom: 14 },
  cardTitle:      { fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 15, color: '#1A1A2E', marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid #E8E8F0' },
  typeGrid:       { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 },
  typeCard:       { background: '#F8F8FC', border: '2px solid #E8E8F0', borderRadius: 10, padding: '16px 10px', cursor: 'pointer', textAlign: 'center', transition: 'all .15s' },
  typeCardOn:     { borderColor: '#F5A623', background: 'rgba(245,166,35,0.05)' },
  typeIcon:       { fontSize: 24, marginBottom: 6 },
  typeTitle:      { fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 13, color: '#1A1A2E', marginBottom: 3 },
  typeSub:        { fontSize: 11, color: '#8B8DA0', lineHeight: 1.4 },
  charCount:      { fontSize: 11, color: '#8B8DA0', textAlign: 'right', marginTop: 3 },

  // ── AI specific styles ──
  descLabelRow:   { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, flexWrap: 'wrap', gap: 8 },
  aiBadge:        { display: 'inline-flex', alignItems: 'center', gap: 5, background: 'rgba(245,166,35,0.08)', border: '1px solid rgba(245,166,35,0.25)', color: '#92400e', fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 20, marginBottom: 8 },

  rupeeWrap:      { position: 'relative' },
  rupee:          { position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 14, color: '#4B4D6B', pointerEvents: 'none' },
  checkLabel:     { display: 'flex', alignItems: 'center', fontSize: 13, color: '#4B4D6B', cursor: 'pointer', marginBottom: 16 },
  pricingHint:    { background: 'rgba(245,166,35,0.06)', border: '1px solid rgba(245,166,35,0.2)', borderRadius: 8, padding: 14 },
  reviewGrid:     { display: 'flex', flexDirection: 'column', gap: 0, marginBottom: 16 },
  reviewRow:      { display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #E8E8F0' },
  reviewLabel:    { fontSize: 12, color: '#8B8DA0', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.3px' },
  reviewValue:    { fontSize: 13, fontWeight: 600, color: '#1A1A2E', textAlign: 'right', maxWidth: '65%' },
  reviewDesc:     { background: '#F8F8FC', borderRadius: 8, padding: 14 },
  navRow:         { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
};
