const Demand = require('../models/Demand');

// GET /api/demands
exports.getDemands = async (req, res) => {
  try {
    const { category, status = 'open', page = 1, limit = 12 } = req.query;
    const query = { status };
    if (category) query.category = category;

    const skip = (Number(page) - 1) * Number(limit);
    const [demands, total] = await Promise.all([
      Demand.find(query)
        .populate('postedBy', 'firstName lastName college avatar initials')
        .sort('-createdAt')
        .skip(skip)
        .limit(Number(limit)),
      Demand.countDocuments(query),
    ]);

    res.json({ success: true, count: demands.length, total, demands });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/demands
exports.createDemand = async (req, res) => {
  try {
    const demand = await Demand.create({
      ...req.body,
      postedBy: req.user._id,
      college: req.user.college,
      budgetMin: req.body.budgetMin ? Number(req.body.budgetMin) : undefined,
      budgetMax: req.body.budgetMax ? Number(req.body.budgetMax) : undefined,
    });
    res.status(201).json({ success: true, demand });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/demands/:id/status
exports.updateDemandStatus = async (req, res) => {
  try {
    const demand = await Demand.findById(req.params.id);
    if (!demand)
      return res.status(404).json({ success: false, message: 'Demand not found' });

    if (demand.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Not authorized' });

    demand.status = req.body.status;
    await demand.save();
    res.json({ success: true, demand });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/demands/:id
exports.deleteDemand = async (req, res) => {
  try {
    const demand = await Demand.findById(req.params.id);
    if (!demand)
      return res.status(404).json({ success: false, message: 'Demand not found' });

    if (demand.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Not authorized' });

    await demand.deleteOne();
    res.json({ success: true, message: 'Demand deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/demands/my
exports.getMyDemands = async (req, res) => {
  try {
    const demands = await Demand.find({ postedBy: req.user._id }).sort('-createdAt');
    res.json({ success: true, demands });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
