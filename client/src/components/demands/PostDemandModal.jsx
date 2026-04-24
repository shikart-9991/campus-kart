import React, { useState } from 'react';
import { CATEGORIES } from '../../utils/constants';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const INIT = {
  title: '', description: '', category: '',
  demandType: 'either', budgetMin: '', budgetMax: '',
};

export default function PostDemandModal({ onClose, onCreated }) {
  const [form, setForm]     = useState(INIT);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim())       e.title       = 'Title is required';
    if (!form.description.trim()) e.description = 'Description is required';
    if (!form.category)           e.category    = 'Select a category';
    if (form.budgetMin && form.budgetMax && Number(form.budgetMin) > Number(form.budgetMax))
      e.budgetMax = 'Max budget must be greater than min';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {
        ...form,
        budgetMin: form.budgetMin ? Number(form.budgetMin) : undefined,
        budgetMax: form.budgetMax ? Number(form.budgetMax) : undefined,
      };
      const { data } = await api.post('/demands', payload);
      toast.success('Demand posted! Sellers will reach out.');
      onCreated?.(data.demand);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post demand');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 540 }} onClick={(e) => e.stopPropagation()}>

        <div className="modal-header">
          <h3 className="modal-title">📋 Post a Demand</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <p style={S.intro}>
          Tell the community what you're looking for. Sellers who have it will respond directly.
        </p>

        <form onSubmit={handleSubmit}>
          {/* Title */}
          <div className="form-group">
            <label className="form-label">What are you looking for? *</label>
            <input
  className={`form-input ${errors.title ? 'error' : ''}`}
  placeholder='e.g. Looking for a monitor, 24" or 27"'
  value={form.title}
  onChange={set('title')}
  maxLength={150}
/>
            {errors.title && <div className="form-error">{errors.title}</div>}
          </div>

          {/* Category + Type row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                className={`form-input ${errors.category ? 'error' : ''}`}
                value={form.category}
                onChange={set('category')}
              >
                <option value="">Select…</option>
                {CATEGORIES.map(({ label, icon }) => (
                  <option key={label} value={label}>{icon} {label}</option>
                ))}
              </select>
              {errors.category && <div className="form-error">{errors.category}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Looking to…</label>
              <select className="form-input" value={form.demandType} onChange={set('demandType')}>
                <option value="either">Buy or Rent</option>
                <option value="buy">Buy Only</option>
                <option value="rent">Rent Only</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label">More Details *</label>
            <textarea
              className={`form-input ${errors.description ? 'error' : ''}`}
              rows={3}
              placeholder="Specs, preferred condition, urgency, location preference…"
              value={form.description}
              onChange={set('description')}
              maxLength={1000}
              style={{ resize: 'vertical' }}
            />
            {errors.description && <div className="form-error">{errors.description}</div>}
          </div>

          {/* Budget */}
          <div className="form-group">
            <label className="form-label">Budget Range (₹) <span style={{ color: '#8B8DA0', fontWeight: 400, textTransform: 'none' }}>— optional</span></label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 8, alignItems: 'center' }}>
              <div style={S.rupeeWrap}>
                <span style={S.rupeeIcon}>₹</span>
                <input
                  className="form-input"
                  type="number"
                  min="0"
                  placeholder="Min"
                  value={form.budgetMin}
                  onChange={set('budgetMin')}
                  style={{ paddingLeft: 26 }}
                />
              </div>
              <span style={{ color: '#8B8DA0', fontSize: 13, textAlign: 'center' }}>to</span>
              <div style={S.rupeeWrap}>
                <span style={S.rupeeIcon}>₹</span>
                <input
                  className={`form-input ${errors.budgetMax ? 'error' : ''}`}
                  type="number"
                  min="0"
                  placeholder="Max"
                  value={form.budgetMax}
                  onChange={set('budgetMax')}
                  style={{ paddingLeft: 26 }}
                />
              </div>
            </div>
            {errors.budgetMax && <div className="form-error">{errors.budgetMax}</div>}
          </div>

          <button
            type="submit"
            className="btn btn-amber btn-lg btn-full"
            style={{ marginTop: 4 }}
            disabled={loading}
          >
            {loading ? 'Posting…' : '📋 Post Demand'}
          </button>
        </form>
      </div>
    </div>
  );
}

const S = {
  intro: { fontSize: 13, color: '#4B4D6B', marginBottom: 20, lineHeight: 1.6 },
  rupeeWrap: { position: 'relative' },
  rupeeIcon: {
    position: 'absolute', left: 9, top: '50%',
    transform: 'translateY(-50%)', fontSize: 13,
    color: '#4B4D6B', pointerEvents: 'none',
  },
};
