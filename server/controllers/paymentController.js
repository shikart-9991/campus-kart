// NEW FILE: server/controllers/paymentController.js

const Razorpay = require('razorpay');
const crypto   = require('crypto');
const Order    = require('../models/Order');
const Listing  = require('../models/Listing');

// Initialise Razorpay instance (lazy — created once)
const getRazorpay = () =>
  new Razorpay({
    key_id:     process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });

// ─────────────────────────────────────────────────────────────
// POST /api/payments/create-order
// Called just before showing the Razorpay checkout widget.
// Creates a Razorpay order and also creates/updates our DB order.
// ─────────────────────────────────────────────────────────────
exports.createRazorpayOrder = async (req, res) => {
  try {
    const {
      listingId, orderType,
      rentStartDate, rentEndDate,
      meetupLocation, notes,
    } = req.body;

    // ── Validate listing ──────────────────────────────────
    const listing = await Listing.findById(listingId);
    if (!listing)
      return res.status(404).json({ success: false, message: 'Listing not found' });

    if (listing.status !== 'active')
      return res.status(400).json({ success: false, message: 'Listing is no longer available' });

    if (listing.seller.toString() === req.user._id.toString())
      return res.status(400).json({ success: false, message: 'You cannot buy your own listing' });

    // ── Calculate amount ──────────────────────────────────
    let amount = 0;
    let rentDays = 0;

    if (orderType === 'buy') {
      amount = listing.price;
    } else {
      const start = new Date(rentStartDate);
      const end   = new Date(rentEndDate);
      rentDays = Math.ceil((end - start) / 86400000);
      if (rentDays < 1)
        return res.status(400).json({ success: false, message: 'Invalid rental period' });
      amount = listing.rentPrice * rentDays;
    }

    if (!amount || amount <= 0)
      return res.status(400).json({ success: false, message: 'Invalid amount' });

    // ── Create Razorpay order ─────────────────────────────
    // Razorpay expects amount in paise (₹1 = 100 paise)
    const razorpayOrder = await getRazorpay().orders.create({
      amount:   Math.round(amount * 100),
      currency: 'INR',
      receipt:  `ck_${Date.now()}`,
      notes: {
        listingId:  listingId,
        buyerId:    req.user._id.toString(),
        orderType,
      },
    });

    // ── Save a pending order in our DB ────────────────────
    const order = await Order.create({
      listing:       listingId,
      buyer:         req.user._id,
      seller:        listing.seller,
      orderType,
      amount,
      rentStartDate: orderType === 'rent' ? rentStartDate : undefined,
      rentEndDate:   orderType === 'rent' ? rentEndDate   : undefined,
      rentDays:      orderType === 'rent' ? rentDays      : undefined,
      meetupLocation,
      notes,
      paymentStatus:    'initiated',
      paymentMethod:    'razorpay',
      razorpayOrderId:  razorpayOrder.id,
      status:           'pending',
    });

    await order.populate([
      { path: 'listing', select: 'title images price rentPrice' },
      { path: 'seller',  select: 'firstName lastName college phone' },
    ]);

    res.status(201).json({
      success: true,
      order,
      razorpay: {
        key:         process.env.RAZORPAY_KEY_ID,
        orderId:     razorpayOrder.id,
        amount:      razorpayOrder.amount,      // in paise
        currency:    razorpayOrder.currency,
        name:        'Campus Kart',
        description: `${orderType === 'buy' ? 'Purchase' : 'Rental'}: ${listing.title}`,
        prefill: {
          name:  `${req.user.firstName} ${req.user.lastName}`,
          email: req.user.email,
          contact: req.user.phone || '',
        },
      },
    });
  } catch (err) {
    console.error('createRazorpayOrder error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────
// POST /api/payments/verify
// Called after Razorpay checkout succeeds on the frontend.
// Verifies the HMAC signature — NEVER skip this step.
// ─────────────────────────────────────────────────────────────
exports.verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderId,           // our internal Order._id
    } = req.body;

    // ── Signature verification ────────────────────────────
    const body      = razorpay_order_id + '|' + razorpay_payment_id;
    const expected  = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    if (expected !== razorpay_signature) {
      // Mark payment as failed in DB
      await Order.findByIdAndUpdate(orderId, { paymentStatus: 'failed' });
      return res.status(400).json({ success: false, message: 'Payment verification failed' });
    }

    // ── Update our order ──────────────────────────────────
    const order = await Order.findByIdAndUpdate(
      orderId,
      {
        paymentStatus:     'paid',
        paymentMethod:     'razorpay',
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        status:            'confirmed',   // auto-confirm on successful payment
        paidAt:            new Date(),
      },
      { new: true }
    ).populate([
      { path: 'listing', select: 'title images price rentPrice' },
      { path: 'seller',  select: 'firstName lastName college phone' },
    ]);

    if (!order)
      return res.status(404).json({ success: false, message: 'Order not found' });

    // Mark listing as sold/rented
    const newListingStatus = order.orderType === 'buy' ? 'sold' : 'rented';
    await Listing.findByIdAndUpdate(order.listing._id, { status: newListingStatus });

    res.json({ success: true, order });
  } catch (err) {
    console.error('verifyPayment error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────
// POST /api/payments/webhook
// Razorpay server-side webhook (optional but recommended).
// Add this URL in Razorpay Dashboard → Webhooks.
// ─────────────────────────────────────────────────────────────
exports.handleWebhook = async (req, res) => {
  try {
    const webhookSecret    = process.env.RAZORPAY_WEBHOOK_SECRET;
    const webhookSignature = req.headers['x-razorpay-signature'];

    if (webhookSecret && webhookSignature) {
      const body     = JSON.stringify(req.body);
      const expected = crypto
        .createHmac('sha256', webhookSecret)
        .update(body)
        .digest('hex');

      if (expected !== webhookSignature) {
        return res.status(400).json({ success: false, message: 'Invalid webhook signature' });
      }
    }

    const { event, payload } = req.body;

    if (event === 'payment.captured') {
      const rzpOrderId = payload.payment.entity.order_id;
      await Order.findOneAndUpdate(
        { razorpayOrderId: rzpOrderId },
        { paymentStatus: 'paid', status: 'confirmed', paidAt: new Date() }
      );
    }

    if (event === 'payment.failed') {
      const rzpOrderId = payload.payment.entity.order_id;
      const order = await Order.findOneAndUpdate(
        { razorpayOrderId: rzpOrderId },
        { paymentStatus: 'failed' },
        { new: true }
      );
      if (order) {
        // Restore listing to active so others can buy
        await Listing.findByIdAndUpdate(order.listing, { status: 'active' });
      }
    }

    res.json({ success: true });
  } catch (err) {
    console.error('webhook error:', err);
    res.status(500).json({ success: false });
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/payments/key
// Returns the Razorpay public key to the frontend safely.
// ─────────────────────────────────────────────────────────────
exports.getKey = (req, res) => {
  res.json({ success: true, key: process.env.RAZORPAY_KEY_ID });
};
