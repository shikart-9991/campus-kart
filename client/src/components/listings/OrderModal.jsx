// REPLACE: client/src/components/listings/OrderModal.jsx
// Changes from original:
//   • Added payment method toggle (Razorpay online / Cash at meetup)
//   • On Razorpay path: calls /api/payments/create-order → opens checkout
//     → calls /api/payments/verify → shows success screen
//   • On Cash path: original flow (POST /api/orders) unchanged
//   • Added PaymentSuccess screen inside the modal

import React, { useState } from 'react';
import api from '../../utils/api';
import { useRazorpay } from '../../hooks/useRazorpay';
import { formatPrice } from '../../utils/constants';
import toast from 'react-hot-toast';

const STEPS = { DETAILS: 'details', PAYING: 'paying', SUCCESS: 'success' };

export default function OrderModal({ listing, mode, onClose, onSuccess }) {
  const isBuy  = mode === 'buy';
  const isRent = mode === 'rent';
  const today  = new Date().toISOString().split('T')[0];

  const { openCheckout } = useRazorpay();

  const [step, setStep]   = useState(STEPS.DETAILS);
  const [form, setForm]   = useState({
    meetupLocation: '',
    notes: '',
    rentStartDate: today,
    rentEndDate: '',
    paymentMethod: 'razorpay',   // 'razorpay' | 'cash'
  });
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);
  const [paidOrder, setPaidOrder] = useState(null);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: '' }));
  };

  // Live rent total
  const rentDays = (() => {
    if (!isRent || !form.rentStartDate || !form.rentEndDate) return 0;
    return Math.max(0, Math.ceil(
      (new Date(form.rentEndDate) - new Date(form.rentStartDate)) / 86400000
    ));
  })();
  const rentTotal = rentDays * (listing.rentPrice || 0);
  const finalAmount = isBuy ? (listing.price || 0) : rentTotal;

  const validate = () => {
    const e = {};
    if (isRent) {
      if (!form.rentStartDate) e.rentStartDate = 'Start date required';
      if (!form.rentEndDate)   e.rentEndDate   = 'End date required';
      else if (rentDays < 1)   e.rentEndDate   = 'End date must be after start date';
    }
    setErrors(e);
    return !Object.keys(e).length;
  };

  // ── CASH flow (original behaviour) ───────────────────────
  const handleCashSubmit = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/orders', {
        listingId:      listing._id,
        orderType:      isBuy ? 'buy' : 'rent',
        meetupLocation: form.meetupLocation,
        notes:          form.notes,
        ...(isRent && { rentStartDate: form.rentStartDate, rentEndDate: form.rentEndDate }),
      });
      toast.success(isBuy ? 'Order placed! Contact the seller.' : 'Rental request sent!');
      onSuccess(data.order);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not place order');
    } finally {
      setLoading(false);
    }
  };

  // ── RAZORPAY flow ─────────────────────────────────────────
  const handleRazorpaySubmit = async () => {
    setLoading(true);
    try {
      // Step 1: Create Razorpay order + our pending DB order
      const { data } = await api.post('/payments/create-order', {
        listingId:      listing._id,
        orderType:      isBuy ? 'buy' : 'rent',
        meetupLocation: form.meetupLocation,
        notes:          form.notes,
        ...(isRent && { rentStartDate: form.rentStartDate, rentEndDate: form.rentEndDate }),
      });

      setLoading(false);
      const { order, razorpay } = data;

      // Step 2: Open Razorpay checkout
      await openCheckout({
        key:         razorpay.key,
        orderId:     razorpay.orderId,
        amount:      razorpay.amount,
        currency:    razorpay.currency,
        name:        razorpay.name,
        description: razorpay.description,
        prefill:     razorpay.prefill,

        onDismiss: () => {
          toast('Payment cancelled. Your order is saved — pay later from My Orders.', { icon: 'ℹ️' });
          onClose();
        },

        onSuccess: async (rzpResponse) => {
          setLoading(true);
          try {
            // Step 3: Verify signature on our backend
            const { data: verifyData } = await api.post('/payments/verify', {
              razorpay_order_id:   rzpResponse.razorpay_order_id,
              razorpay_payment_id: rzpResponse.razorpay_payment_id,
              razorpay_signature:  rzpResponse.razorpay_signature,
              orderId:             order._id,
            });
            setPaidOrder(verifyData.order);
            setStep(STEPS.SUCCESS);
          } catch {
            toast.error('Payment verification failed. Contact support with payment ID: ' + rzpResponse.razorpay_payment_id);
            onClose();
          } finally {
            setLoading(false);
          }
        },
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not initiate payment');
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    if (form.paymentMethod === 'razorpay') {
      await handleRazorpaySubmit();
    } else {
      await handleCashSubmit();
    }
  };

  // ── Success screen ────────────────────────────────────────
  if (step === STEPS.SUCCESS && paidOrder) {
    return (
      <div className="modal-overlay" onClick={() => { onSuccess(paidOrder); }}>
        <div className="modal" style={{ maxWidth: 440, textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
          <div style={S.successIcon}>✅</div>
          <h3 style={S.successTitle}>Payment Successful!</h3>
          <p style={S.successSub}>Your payment of <strong>{formatPrice(paidOrder.amount)}</strong> was received.</p>

          <div style={S.successDetails}>
            <div style={S.successRow}>
              <span>Payment ID</span>
              <span style={{ fontFamily: 'monospace', fontSize: 11 }}>{paidOrder.razorpayPaymentId}</span>
            </div>
            <div style={S.successRow}>
              <span>Order Status</span>
              <span style={{ color: '#22C55E', fontWeight: 700 }}>Confirmed</span>
            </div>
            <div style={S.successRow}>
              <span>Item</span>
              <span style={{ maxWidth: 200, textAlign: 'right', fontSize: 12 }}>{listing.title}</span>
            </div>
          </div>

          <p style={{ fontSize: 12, color: '#8B8DA0', marginBottom: 20 }}>
            The seller has been notified. Coordinate a meetup to collect your item.
          </p>

          <button
            className="btn btn-amber btn-lg btn-full"
            onClick={() => onSuccess(paidOrder)}
          >
            Go to My Orders →
          </button>
        </div>
      </div>
    );
  }

  // ── Main modal ────────────────────────────────────────────
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>

        <div className="modal-header">
          <h3 className="modal-title">
            {isBuy ? '💳 Buy Now' : '⏱ Rent Item'}
          </h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {/* Listing summary */}
        <div style={S.summary}>
          <div style={S.summaryImg}>
            {listing.images?.[0]?.url
              ? <img src={listing.images[0].url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : <span style={{ fontSize: 24 }}>📦</span>}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={S.summaryTitle}>{listing.title}</div>
            <div style={S.summaryMeta}>{listing.college}</div>
          </div>
        </div>

        <hr className="divider" />

        {/* Rent dates */}
        {isRent && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Start Date</label>
              <input type="date" className={`form-input ${errors.rentStartDate ? 'error' : ''}`}
                value={form.rentStartDate} min={today} onChange={set('rentStartDate')} />
              {errors.rentStartDate && <div className="form-error">{errors.rentStartDate}</div>}
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">End Date</label>
              <input type="date" className={`form-input ${errors.rentEndDate ? 'error' : ''}`}
                value={form.rentEndDate} min={form.rentStartDate || today} onChange={set('rentEndDate')} />
              {errors.rentEndDate && <div className="form-error">{errors.rentEndDate}</div>}
            </div>
          </div>
        )}

        {isRent && rentDays > 0 && (
          <div style={S.rentPreview}>
            <span>{rentDays} day{rentDays > 1 ? 's' : ''} × {formatPrice(listing.rentPrice)}</span>
            <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 16 }}>
              {formatPrice(rentTotal)}
            </span>
          </div>
        )}

        {/* Meetup location */}
        <div className="form-group">
          <label className="form-label">Meetup Location (optional)</label>
          <input className="form-input" placeholder="e.g. Main gate, Library entrance…"
            value={form.meetupLocation} onChange={set('meetupLocation')} />
        </div>

        {/* Notes */}
        <div className="form-group">
          <label className="form-label">Message to Seller (optional)</label>
          <textarea className="form-input" rows={2} placeholder="Any questions or special requests…"
            value={form.notes} onChange={set('notes')} style={{ resize: 'none' }} />
        </div>

        {/* ── Payment method picker ── */}
        <div className="form-group" style={{ marginBottom: 16 }}>
          <label className="form-label">Payment Method</label>
          <div style={S.paymentMethods}>
            <button
              type="button"
              style={{ ...S.pmBtn, ...(form.paymentMethod === 'razorpay' ? S.pmBtnOn : {}) }}
              onClick={() => setForm((f) => ({ ...f, paymentMethod: 'razorpay' }))}
            >
              <div style={S.pmIcon}>💳</div>
              <div>
                <div style={S.pmTitle}>Pay Online</div>
                <div style={S.pmSub}>UPI, Cards, Net Banking</div>
              </div>
              {form.paymentMethod === 'razorpay' && <span style={S.pmCheck}>✓</span>}
            </button>

            <button
              type="button"
              style={{ ...S.pmBtn, ...(form.paymentMethod === 'cash' ? S.pmBtnOn : {}) }}
              onClick={() => setForm((f) => ({ ...f, paymentMethod: 'cash' }))}
            >
              <div style={S.pmIcon}>🤝</div>
              <div>
                <div style={S.pmTitle}>Cash at Meetup</div>
                <div style={S.pmSub}>Pay seller in person</div>
              </div>
              {form.paymentMethod === 'cash' && <span style={S.pmCheck}>✓</span>}
            </button>
          </div>
        </div>

        {/* Amount row */}
        <div style={S.amountRow}>
          <span style={S.amountLabel}>Total Amount</span>
          <span style={S.amount}>
            {finalAmount > 0 ? formatPrice(finalAmount) : '—'}
          </span>
        </div>

        {/* CTA */}
        <button
          className="btn btn-amber btn-lg btn-full"
          style={{ marginTop: 14 }}
          onClick={handleSubmit}
          disabled={loading || (isRent && rentDays < 1)}
        >
          {loading
            ? 'Processing…'
            : form.paymentMethod === 'razorpay'
            ? `Pay ${finalAmount > 0 ? formatPrice(finalAmount) : ''} Online →`
            : isBuy
            ? `Confirm Order — ${formatPrice(listing.price)}`
            : rentDays > 0
            ? `Confirm Rental — ${formatPrice(rentTotal)}`
            : 'Select rental dates first'}
        </button>

        <p style={S.notice}>
          {form.paymentMethod === 'razorpay'
            ? '🔒 Payments secured by Razorpay. UPI, cards & net banking accepted.'
            : 'ℹ️ Settle payment directly with the seller at meetup.'}
        </p>
      </div>
    </div>
  );
}

const S = {
  summary: { display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 },
  summaryImg: { width: 52, height: 44, borderRadius: 8, background: '#F0F0F8', overflow: 'hidden', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  summaryTitle: { fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 14, color: '#1A1A2E', marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical' },
  summaryMeta: { fontSize: 12, color: '#8B8DA0' },
  rentPreview: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(245,166,35,0.07)', border: '1px solid rgba(245,166,35,0.2)', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: '#4B4D6B' },
  paymentMethods: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 },
  pmBtn: { display: 'flex', alignItems: 'center', gap: 10, padding: '12px', border: '1.5px solid #E8E8F0', borderRadius: 10, background: '#FFF', cursor: 'pointer', textAlign: 'left', position: 'relative', transition: 'all .15s' },
  pmBtnOn: { borderColor: '#F5A623', background: 'rgba(245,166,35,0.04)' },
  pmIcon: { fontSize: 22, flexShrink: 0 },
  pmTitle: { fontWeight: 700, fontSize: 13, color: '#1A1A2E', marginBottom: 1 },
  pmSub: { fontSize: 11, color: '#8B8DA0' },
  pmCheck: { position: 'absolute', top: 8, right: 10, color: '#F5A623', fontWeight: 800, fontSize: 14 },
  amountRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#F8F8FC', borderRadius: 8, padding: '12px 16px' },
  amountLabel: { fontSize: 13, color: '#4B4D6B', fontWeight: 600 },
  amount: { fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 20, color: '#1A1A2E' },
  notice: { marginTop: 10, fontSize: 11, color: '#8B8DA0', textAlign: 'center', lineHeight: 1.5 },
  successIcon: { fontSize: 56, marginBottom: 12 },
  successTitle: { fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 22, color: '#1A1A2E', marginBottom: 6 },
  successSub: { fontSize: 14, color: '#4B4D6B', marginBottom: 20 },
  successDetails: { background: '#F8F8FC', borderRadius: 10, padding: 14, marginBottom: 16, display: 'flex', flexDirection: 'column', gap: 0 },
  successRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #E8E8F0', fontSize: 12, color: '#4B4D6B' },
};
