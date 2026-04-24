// REPLACE: server/models/Order.js
// Changes from original:
//   • paymentStatus expanded to include 'initiated'
//   • Added razorpayOrderId, razorpayPaymentId, razorpaySignature fields
//   • Added paymentMethod field

const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    listing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Listing',
      required: true,
    },
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    orderType: {
      type: String,
      enum: ['buy', 'rent'],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    // Rental-specific fields
    rentStartDate: Date,
    rentEndDate:   Date,
    rentDays:      Number,

    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled', 'disputed'],
      default: 'pending',
    },

    // ── Payment fields ──────────────────────────────────────
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'initiated', 'paid', 'refunded', 'failed'],
      default: 'unpaid',
    },
    paymentMethod: {
      type: String,
      enum: ['razorpay', 'cash'],
      default: 'cash',
    },
    // Razorpay IDs — stored after successful payment
    razorpayOrderId:   { type: String, default: '' },
    razorpayPaymentId: { type: String, default: '' },
    razorpaySignature: { type: String, default: '' },
    paidAt:            { type: Date },
    // ────────────────────────────────────────────────────────

    meetupLocation: { type: String, default: '' },
    notes:          { type: String },

    buyerReview: {
      rating:    { type: Number, min: 1, max: 5 },
      comment:   String,
      createdAt: Date,
    },
    sellerReview: {
      rating:    { type: Number, min: 1, max: 5 },
      comment:   String,
      createdAt: Date,
    },
  },
  { timestamps: true }
);

orderSchema.index({ buyer: 1, status: 1 });
orderSchema.index({ seller: 1, status: 1 });
orderSchema.index({ listing: 1 });
orderSchema.index({ razorpayOrderId: 1 });

module.exports = mongoose.model('Order', orderSchema);
