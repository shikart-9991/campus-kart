# Campus Kart — Payment Gateway Integration
# Razorpay (UPI, Cards, Net Banking — ₹ INR)
# ─────────────────────────────────────────────────────────────

## 1. Get Razorpay credentials (free)

1. Sign up at https://dashboard.razorpay.com
2. Go to Settings → API Keys → Generate Key (Test mode for dev)
3. Copy Key ID and Key Secret

## 2. Server setup

# Install Razorpay SDK (run inside /server)
cd server
npm install razorpay

# Add to server/.env  (copy from .env.example):
RAZORPAY_KEY_ID=rzp_test_XXXXXXXXXXXXXXXX
RAZORPAY_KEY_SECRET=your_key_secret
# Optional — for webhook signature verification:
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret

## 3. Copy the files from this zip into your project

Replace / add these files:

server/
  package.json              ← razorpay dependency added
  index.js                  ← /api/payments route registered
  models/Order.js           ← paymentStatus, razorpayOrderId etc. added
  controllers/paymentController.js   ← NEW
  routes/payments.js        ← NEW

client/src/
  hooks/useRazorpay.js      ← NEW  — loads Razorpay SDK + openCheckout()
  components/listings/OrderModal.jsx  ← REPLACED — payment method picker
  components/common/PaymentBadge.jsx  ← NEW  — reusable payment status badge

## 4. Register the payment route (already done in provided index.js)

In server/index.js, BEFORE express.json(), add:
  app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));

Then after other routes:
  app.use('/api/payments', require('./routes/payments'));

## 5. Use PaymentBadge in OrdersTab (optional enhancement)

In client/src/components/profile/OrdersTab.jsx, import and use it:

  import PaymentBadge from '../common/PaymentBadge';

  // Inside OrderRow, next to the status pill:
  <PaymentBadge status={order.paymentStatus} method={order.paymentMethod} />

## 6. Test in development

Use Razorpay test cards:
  Success:  4111 1111 1111 1111  (any future expiry, any CVV)
  Failure:  4000 0000 0000 0002

Test UPI ID (success):  success@razorpay
Test UPI ID (failure):  failure@razorpay

## 7. Webhook (optional but recommended for production)

In Razorpay Dashboard → Webhooks → Add New Webhook:
  URL: https://yourdomain.com/api/payments/webhook
  Events: payment.captured, payment.failed
  Secret: set RAZORPAY_WEBHOOK_SECRET in your .env

## 8. Go live

1. Complete Razorpay KYC (takes 1–2 business days)
2. Swap test keys for live keys in .env
   RAZORPAY_KEY_ID=rzp_live_XXXXXXXXXXXXXXXX
   RAZORPAY_KEY_SECRET=your_live_secret
3. Test one real ₹1 transaction to confirm

## Payment flow summary

User clicks Buy/Rent
  → Picks "Pay Online" 
  → POST /api/payments/create-order
      Server: validates listing, calculates amount,
              creates Razorpay order (amount in paise),
              saves pending Order in MongoDB with razorpayOrderId
      Returns: { order, razorpay: { key, orderId, amount, ... } }
  → Frontend opens Razorpay checkout widget
  → User pays via UPI / card / net banking
  → Razorpay calls handler({ razorpay_order_id, razorpay_payment_id, razorpay_signature })
  → POST /api/payments/verify
      Server: verifies HMAC signature (crypto.createHmac)
              updates Order: paymentStatus=paid, status=confirmed, paidAt=now
              updates Listing: status=sold/rented
      Returns: { order }
  → Modal shows success screen with payment ID
  → User navigates to My Orders

## Files changed summary

| File | Change |
|---|---|
| server/models/Order.js | +paymentStatus('initiated','failed'), +razorpayOrderId/PaymentId/Signature, +paidAt, +paymentMethod |
| server/controllers/paymentController.js | NEW — createRazorpayOrder, verifyPayment, handleWebhook, getKey |
| server/routes/payments.js | NEW — 4 payment routes |
| server/index.js | +/api/payments route, +raw body middleware for webhook |
| server/package.json | +razorpay ^2.9.2 |
| client/src/hooks/useRazorpay.js | NEW — script loader + openCheckout |
| client/src/components/listings/OrderModal.jsx | +payment method picker, Razorpay flow, success screen |
| client/src/components/common/PaymentBadge.jsx | NEW — reusable badge |
