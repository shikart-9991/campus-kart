const Feedback = require('../models/Feedback');

// POST /api/feedback
exports.submitFeedback = async (req, res) => {
  try {
    const { rating, message, type, name, email } = req.body;
    const feedback = await Feedback.create({
      rating,
      message,
      type,
      name: req.user ? req.user.fullName : name,
      email: req.user ? req.user.email : email,
      user: req.user ? req.user._id : undefined,
    });
    res.status(201).json({ success: true, feedback });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
