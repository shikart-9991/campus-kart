// REPLACE: server/routes/auth.js

const express  = require('express');
const { body } = require('express-validator');
const router   = express.Router();
const bcrypt   = require('bcryptjs');
const User     = require('../models/User');
const { sendOtpEmail } = require('../config/email');
const {
  register, login, getMe, updateProfile, changePassword,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

// ── Original routes (unchanged) ──────────────────────────
router.post('/register', [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password min 6 characters'),
  body('college').trim().notEmpty().withMessage('College is required'),
], register);

router.post('/login', [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required'),
], login);

router.get('/me', protect, getMe);
router.put('/update-profile', protect, upload.single('avatar'), updateProfile);
router.put('/change-password', protect, changePassword);

router.post('/make-admin', protect, async (req, res) => {
  try {
    const adminCount = await User.countDocuments({ role: 'admin' });
    if (adminCount > 0)
      return res.status(403).json({
        success: false,
        message: 'An admin already exists. Ask them to promote you via the Admin → Users panel.',
      });
    const user = await User.findByIdAndUpdate(
      req.user._id, { role: 'admin' }, { new: true }
    );
    res.json({
      success: true,
      message: `${user.firstName} is now an admin. Log out and log back in.`,
      user,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── Forgot Password — Step 1: Send OTP ───────────────────
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email)
      return res.status(400).json({ success: false, message: 'Email is required' });

    const user = await User.findOne({ email: email.toLowerCase() })
      .select('+resetOtp +resetOtpExpiry +resetOtpVerified');

    // Always return success — don't reveal if email exists
    if (!user)
      return res.json({
        success: true,
        message: 'If this email is registered, an OTP has been sent.',
      });

    // Rate limit — 1 OTP per minute
    if (
      user.resetOtpExpiry &&
      new Date() < new Date(user.resetOtpExpiry.getTime() - 9 * 60 * 1000)
    ) {
      return res.status(429).json({
        success: false,
        message: 'Please wait a minute before requesting another OTP.',
      });
    }

    const otp    = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 min

    const salt            = await bcrypt.genSalt(10);
    user.resetOtp         = await bcrypt.hash(otp, salt);
    user.resetOtpExpiry   = expiry;
    user.resetOtpVerified = false;
    await user.save({ validateBeforeSave: false });

    await sendOtpEmail({ to: user.email, firstName: user.firstName, otp });

    res.json({
      success: true,
      message: 'OTP sent successfully. Please check your email.',
    });
  } catch (err) {
    console.error('forgot-password error:', err.message);
    res.status(500).json({
      success: false,
      message: err.message.includes('RESEND_API_KEY')
        ? 'Email service not configured. Add RESEND_API_KEY to server/.env'
        : 'Failed to send OTP. Please try again.',
    });
  }
});

// ── Forgot Password — Step 2: Verify OTP ─────────────────
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp)
      return res.status(400).json({ success: false, message: 'Email and OTP are required' });

    const user = await User.findOne({ email: email.toLowerCase() })
      .select('+resetOtp +resetOtpExpiry +resetOtpVerified');

    if (!user || !user.resetOtp)
      return res.status(400).json({ success: false, message: 'Please request a new OTP' });

    if (new Date() > user.resetOtpExpiry)
      return res.status(400).json({
        success: false,
        message: 'OTP has expired. Please request a new one.',
      });

    const isValid = await bcrypt.compare(otp.trim(), user.resetOtp);
    if (!isValid)
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP. Please check and try again.',
      });

    user.resetOtpVerified = true;
    await user.save({ validateBeforeSave: false });

    res.json({ success: true, message: 'OTP verified successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── Forgot Password — Step 3: Reset Password ─────────────
router.post('/reset-password', async (req, res) => {
  try {
    const { email, newPassword, confirmPassword } = req.body;

    if (!email || !newPassword)
      return res.status(400).json({
        success: false, message: 'Email and new password are required',
      });

    if (newPassword.length < 6)
      return res.status(400).json({
        success: false, message: 'Password must be at least 6 characters',
      });

    if (newPassword !== confirmPassword)
      return res.status(400).json({
        success: false, message: 'Passwords do not match',
      });

    const user = await User.findOne({ email: email.toLowerCase() })
      .select('+password +resetOtp +resetOtpExpiry +resetOtpVerified');

    if (!user)
      return res.status(404).json({ success: false, message: 'User not found' });

    if (!user.resetOtpVerified)
      return res.status(403).json({
        success: false, message: 'Please verify your OTP first',
      });

    if (new Date() > user.resetOtpExpiry)
      return res.status(400).json({
        success: false, message: 'Session expired. Please start over.',
      });

    user.password         = newPassword;
    user.resetOtp         = undefined;
    user.resetOtpExpiry   = undefined;
    user.resetOtpVerified = undefined;
    await user.save();

    res.json({ success: true, message: 'Password reset successfully. You can now log in.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
