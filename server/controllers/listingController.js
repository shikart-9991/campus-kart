const Listing = require('../models/Listing');
const User = require('../models/User');

// GET /api/listings  — browse with search, filter, pagination
exports.getListings = async (req, res) => {
  try {
    const {
      search, category, listingType, minPrice, maxPrice,
      condition, college, status = 'active',
      sort = '-createdAt', page = 1, limit = 12,
    } = req.query;

    const query = { status };

    if (search) query.$text = { $search: search };
    if (category) query.category = category;
    if (listingType) query.listingType = listingType;
    if (college) query.college = college;
    if (condition) query.condition = condition;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [listings, total] = await Promise.all([
      Listing.find(query)
        .populate('seller', 'firstName lastName college rating avatar initials')
        .sort(sort)
        .skip(skip)
        .limit(Number(limit)),
      Listing.countDocuments(query),
    ]);

    res.json({
      success: true,
      count: listings.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: Number(page),
      listings,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/listings/:id
exports.getListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id)
      .populate('seller', 'firstName lastName college rating totalReviews avatar initials phone createdAt');

    if (!listing)
      return res.status(404).json({ success: false, message: 'Listing not found' });

    // Increment views
    listing.views += 1;
    await listing.save({ validateBeforeSave: false });

    res.json({ success: true, listing });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/listings
exports.createListing = async (req, res) => {
  try {
    const images = req.files
      ? req.files.map((f) => ({ url: f.path, publicId: f.filename }))
      : [];

    const listing = await Listing.create({
      ...req.body,
      images,
      seller: req.user._id,
      college: req.user.college,
      isNegotiable: req.body.isNegotiable === 'true',
      price: req.body.price ? Number(req.body.price) : undefined,
      rentPrice: req.body.rentPrice ? Number(req.body.rentPrice) : undefined,
    });

    res.status(201).json({ success: true, listing });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/listings/:id
exports.updateListing = async (req, res) => {
  try {
    let listing = await Listing.findById(req.params.id);
    if (!listing)
      return res.status(404).json({ success: false, message: 'Listing not found' });

    if (listing.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Not authorized' });

    const updates = { ...req.body };
    if (req.files && req.files.length)
      updates.images = req.files.map((f) => ({ url: f.path, publicId: f.filename }));

    listing = await Listing.findByIdAndUpdate(req.params.id, updates, {
      new: true, runValidators: true,
    });
    res.json({ success: true, listing });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/listings/:id
exports.deleteListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing)
      return res.status(404).json({ success: false, message: 'Listing not found' });

    if (listing.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Not authorized' });

    await listing.deleteOne();
    res.json({ success: true, message: 'Listing deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/listings/user/:userId
exports.getUserListings = async (req, res) => {
  try {
    const listings = await Listing.find({ seller: req.params.userId })
      .sort('-createdAt');
    res.json({ success: true, count: listings.length, listings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/listings/:id/wishlist — toggle wishlist
exports.toggleWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const listingId = req.params.id;
    const idx = user.wishlist.indexOf(listingId);

    if (idx === -1) {
      user.wishlist.push(listingId);
    } else {
      user.wishlist.splice(idx, 1);
    }
    await user.save({ validateBeforeSave: false });

    res.json({ success: true, saved: idx === -1, wishlist: user.wishlist });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
