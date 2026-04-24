// NEW FILE: server/routes/payments.js

const express = require('express');
const router  = express.Router();
const {
  createRazorpayOrder,
  verifyPayment,
  handleWebhook,
  getKey,
} = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

// Public — frontend needs the key to initialise Razorpay
router.get('/key', protect, getKey);

// Create Razorpay order + our DB order
router.post('/create-order', protect, createRazorpayOrder);

// Verify payment after checkout completes
router.post('/verify', protect, verifyPayment);

// Razorpay server-side webhook — NO auth, Razorpay signs it with HMAC
// Add https://yourdomain.com/api/payments/webhook in Razorpay Dashboard
router.post(
  '/webhook',
  express.raw({ type: 'application/json' }), // raw body needed for HMAC
  handleWebhook
);

module.exports = router;
