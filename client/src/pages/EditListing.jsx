import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useListing } from '../hooks/useData';
import api from '../utils/api';
import { CATEGORIES, CONDITIONS, RENT_PERIODS } from '../utils/constants';
import toast from 'react-hot-toast';

export default function EditListing() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { listing, loading } = useListing(id);

  const [form, setForm]     = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!listing) return;
    // Redirect if not owner
    if (user && listing.seller?._id !== user._id) {
      toast.error('Not authorized');
      navigate('/browse');
      return;
    }
    setForm({
      title:        listing.title       || '',
      description:  listing.description || '',
      category:     listing.category    || '',
      condition:    listing.condition   || '',
      listingType:  listing.listingType || 'sell',
      price:        listing.price       ?? '',
      rentPrice:    listing.rentPrice   ?? '',
      rentPeriod:   listing.rentPeriod  || 'per day',
      isNegotiable: listing.isNegotiable || false,
      tags:         listing.tags?.join(', ') || '',
      status:       listing.status      || 'active',
    });
  }, [listing, user, navigate]);

  const set = (k) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [k]: val }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
        price:     form.price     ? Number(form.price)     : undefined,
        rentPrice: form.rentPrice ? Number(form.rentPrice) : undefined,
      };
      await api.put(`/listings/${id}`, payload);
      toast.success('Listing updated');
      navigate(`/listing/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this listing? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await api.delete(`/listings/${id}`);
      toast.success('Listing deleted');
      navigate('/profile');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  if (loading || !form) {
    return <div className="loading-page"><div className="spinner" /></div>;
  }

  const showPrice    = form.listingType === 'sell' || form.listingType === 'both';
  const showRent     = form.listingType === 'rent' || form.listingType === 'both';

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 720 }}>
        <div style={{ padding: '24px 0 8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <Link to={`/listing/${id}`} style={{ fontSize: 12, color: '#8B8DA0', textDecoration: 'none' }}>← Back to listing</Link>
            <h1 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 22, marginTop: 4 }}>Edit Listing</h1>
          </div>
          <button className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
            {deleting ? 'Deleting…' : '🗑 Delete Listing'}
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={S.card}>
            <div style={S.cardTitle}>Listing Type</div>
            <div style={S.toggleRow}>
              {[{ v: 'sell', l: '🏷️ Sell' }, { v: 'rent', l: '⏱ Rent Out' }, { v: 'both', l: '⇄ Both' }].map(({ v, l }) => (
                <button key={v} type="button"
                  style={{ ...S.toggleBtn, ...(form.listingType === v ? S.toggleBtnOn : {}) }}
                  onClick={() => setForm((f) => ({ ...f, listingType: v }))}>{l}</button>
              ))}
            </div>
          </div>

          <div style={S.card}>
            <div style={S.cardTitle}>Item Details</div>
            <div className="form-group">
              <label className="form-label">Title</label>
              <input className="form-input" value={form.title} onChange={set('title')} required />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-input" value={form.category} onChange={set('category')} required>
                  {CATEGORIES.map(({ label }) => <option key={label} value={label}>{label}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Condition</label>
                <select className="form-input" value={form.condition} onChange={set('condition')} required>
                  {CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-input" rows={4} value={form.description} onChange={set('description')} style={{ resize: 'vertical' }} required />
            </div>
            <div className="form-group">
              <label className="form-label">Tags (comma separated)</label>
              <input className="form-input" placeholder="e.g. M1, 8GB, with charger" value={form.tags} onChange={set('tags')} />
            </div>
          </div>

          <div style={S.card}>
            <div style={S.cardTitle}>Pricing</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {showPrice && (
                <div className="form-group">
                  <label className="form-label">Sale Price (₹)</label>
                  <input className="form-input" type="number" min="0" value={form.price} onChange={set('price')} required={form.listingType !== 'rent'} />
                </div>
              )}
              {showRent && (
                <div className="form-group">
                  <label className="form-label">Rent Price (₹)</label>
                  <input className="form-input" type="number" min="0" value={form.rentPrice} onChange={set('rentPrice')} required={form.listingType !== 'sell'} />
                </div>
              )}
              {showRent && (
                <div className="form-group">
                  <label className="form-label">Rent Period</label>
                  <select className="form-input" value={form.rentPeriod} onChange={set('rentPeriod')}>
                    {RENT_PERIODS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </div>
              )}
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, color: '#4B4D6B' }}>
              <input type="checkbox" checked={form.isNegotiable} onChange={set('isNegotiable')} />
              Price is negotiable
            </label>
          </div>

          <div style={S.card}>
            <div style={S.cardTitle}>Status</div>
            <select className="form-input" value={form.status} onChange={set('status')}>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="sold">Sold</option>
              <option value="rented">Rented</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: 10, paddingBottom: 40 }}>
            <button type="submit" className="btn btn-amber btn-lg" style={{ flex: 1, justifyContent: 'center' }} disabled={saving}>
              {saving ? 'Saving…' : '✓ Save Changes'}
            </button>
            <Link to={`/listing/${id}`} className="btn btn-outline btn-lg" style={{ padding: '12px 24px' }}>Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}

const S = {
  card: { background: '#FFF', border: '1px solid #E8E8F0', borderRadius: 14, padding: 20, marginBottom: 14 },
  cardTitle: { fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 14, color: '#1A1A2E', marginBottom: 14, paddingBottom: 10, borderBottom: '1px solid #E8E8F0' },
  toggleRow: { display: 'flex', gap: 8 },
  toggleBtn: { flex: 1, padding: '9px 8px', borderRadius: 8, border: '1.5px solid #E8E8F0', background: '#FFF', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans',sans-serif", color: '#4B4D6B', transition: 'all .15s' },
  toggleBtnOn: { borderColor: '#F5A623', color: '#E8940F', background: 'rgba(245,166,35,0.05)' },
};
