const User = require('../models/User');
const Listing = require('../models/Listing');
const Demand = require('../models/Demand');
const Order = require('../models/Order');
const Feedback = require('../models/Feedback');

// GET /api/admin/stats
exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers, totalListings, activeListings,
      totalOrders, completedOrders, totalDemands,
      openDemands, newFeedback,
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Listing.countDocuments(),
      Listing.countDocuments({ status: 'active' }),
      Order.countDocuments(),
      Order.countDocuments({ status: 'completed' }),
      Demand.countDocuments(),
      Demand.countDocuments({ status: 'open' }),
      Feedback.countDocuments({ status: 'new' }),
    ]);

    // Recent activity (last 7 days)
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [newUsers, newListings, newOrders] = await Promise.all([
      User.countDocuments({ createdAt: { $gte: weekAgo } }),
      Listing.countDocuments({ createdAt: { $gte: weekAgo } }),
      Order.countDocuments({ createdAt: { $gte: weekAgo } }),
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers, totalListings, activeListings,
        totalOrders, completedOrders, totalDemands,
        openDemands, newFeedback,
        thisWeek: { newUsers, newListings, newOrders },
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/users
exports.getUsers = async (req, res) => {
  try {
    const { search, role, page = 1, limit = 20 } = req.query;
    const query = {};
    if (role) query.role = role;
    if (search) query.$or = [
      { firstName: new RegExp(search, 'i') },
      { lastName: new RegExp(search, 'i') },
      { email: new RegExp(search, 'i') },
      { college: new RegExp(search, 'i') },
    ];

    const skip = (Number(page) - 1) * Number(limit);
    const [users, total] = await Promise.all([
      User.find(query).sort('-createdAt').skip(skip).limit(Number(limit)),
      User.countDocuments(query),
    ]);

    res.json({ success: true, users, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/admin/users/:id
exports.updateUser = async (req, res) => {
  try {
    const allowed = ['role', 'isActive', 'isVerified'];
    const updates = {};
    allowed.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/listings
exports.getListings = async (req, res) => {
  try {
    const { status, category, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (category) query.category = category;

    const skip = (Number(page) - 1) * Number(limit);
    const [listings, total] = await Promise.all([
      Listing.find(query)
        .populate('seller', 'firstName lastName college email')
        .sort('-createdAt').skip(skip).limit(Number(limit)),
      Listing.countDocuments(query),
    ]);
    res.json({ success: true, listings, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/admin/listings/:id  — approve, feature, remove
exports.moderateListing = async (req, res) => {
  try {
    const listing = await Listing.findByIdAndUpdate(
      req.params.id, req.body, { new: true }
    ).populate('seller', 'firstName lastName');
    if (!listing) return res.status(404).json({ success: false, message: 'Listing not found' });
    res.json({ success: true, listing });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/feedback
exports.getFeedback = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = status ? { status } : {};
    const skip = (Number(page) - 1) * Number(limit);
    const [feedback, total] = await Promise.all([
      Feedback.find(query)
        .populate('user', 'firstName lastName')
        .sort('-createdAt').skip(skip).limit(Number(limit)),
      Feedback.countDocuments(query),
    ]);
    res.json({ success: true, feedback, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/admin/feedback/:id
exports.replyFeedback = async (req, res) => {
  try {
    const fb = await Feedback.findByIdAndUpdate(
      req.params.id,
      { adminReply: req.body.adminReply, status: 'replied' },
      { new: true }
    );
    if (!fb) return res.status(404).json({ success: false, message: 'Feedback not found' });
    res.json({ success: true, feedback: fb });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/demands
exports.getDemands = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = status ? { status } : {};
    const skip = (Number(page) - 1) * Number(limit);
    const [demands, total] = await Promise.all([
      Demand.find(query)
        .populate('postedBy', 'firstName lastName college')
        .sort('-createdAt').skip(skip).limit(Number(limit)),
      Demand.countDocuments(query),
    ]);
    res.json({ success: true, demands, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
