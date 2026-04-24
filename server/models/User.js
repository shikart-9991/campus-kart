// REPLACE: server/models/User.js
// Changes: added resetOtp, resetOtpExpiry, resetOtpVerified fields

const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String, required: [true, 'First name is required'],
      trim: true, maxlength: [50, 'First name cannot exceed 50 characters'],
    },
    lastName: {
      type: String, required: [true, 'Last name is required'],
      trim: true, maxlength: [50, 'Last name cannot exceed 50 characters'],
    },
    email: {
      type: String, required: [true, 'Email is required'],
      unique: true, lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    password: {
      type: String, required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    college:      { type: String, required: [true, 'College is required'], trim: true },
    phone:        { type: String, trim: true },
    avatar:       { type: String, default: '' },
    bio:          { type: String, maxlength: [300, 'Bio cannot exceed 300 characters'], default: '' },
    role:         { type: String, enum: ['user', 'admin'], default: 'user' },
    rating:       { type: Number, default: 0, min: 0, max: 5 },
    totalReviews: { type: Number, default: 0 },
    isVerified:   { type: Boolean, default: false },
    isActive:     { type: Boolean, default: true },
    wishlist:     [{ type: mongoose.Schema.Types.ObjectId, ref: 'Listing' }],

    // ── Password Reset (OTP) ──────────────────────────────
    resetOtp:         { type: String,  select: false },   // 6-digit OTP (hashed)
    resetOtpExpiry:   { type: Date,    select: false },   // expires in 10 mins
    resetOtpVerified: { type: Boolean, select: false, default: false }, // OTP verified?
    // ─────────────────────────────────────────────────────
  },
  {
    timestamps: true,
    toJSON:   { virtuals: true },
    toObject: { virtuals: true },
  }
);

userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

userSchema.virtual('initials').get(function () {
  return `${this.firstName[0]}${this.lastName[0]}`.toUpperCase();
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
