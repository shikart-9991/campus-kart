// ADD TO: server/routes/auth.js  (add this block before module.exports)
// ─────────────────────────────────────────────────────────────
// GET /api/auth/test-email?to=your@email.com
// Hit this route once from browser to confirm email is working.
// REMOVE THIS ROUTE before going live.
// ─────────────────────────────────────────────────────────────

// USAGE: Open browser and go to:
// http://localhost:5000/api/auth/test-email?to=shikhart042@gmail.com

router.get('/test-email', async (req, res) => {
  const { to } = req.query;
  if (!to) return res.status(400).json({ success: false, message: 'Add ?to=youremail@gmail.com' });
  try {
    const { sendOtpEmail } = require('../config/email');
    await sendOtpEmail({ to, firstName: 'Test User', otp: '123456' });
    res.json({ success: true, message: `Test email sent to ${to}. Check your inbox and spam folder.` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
