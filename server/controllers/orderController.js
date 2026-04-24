const Order = require('../models/Order');
const Listing = require('../models/Listing');
const User = require('../models/User');

// POST /api/orders  — place buy or rent order
exports.createOrder = async (req, res) => {
  try {
    const { listingId, orderType, rentStartDate, rentEndDate, meetupLocation, notes } = req.body;

    const listing = await Listing.findById(listingId);
    if (!listing)
      return res.status(404).json({ success: false, message: 'Listing not found' });

    if (listing.status !== 'active')
      return res.status(400).json({ success: false, message: 'Listing is no longer available' });

    if (listing.seller.toString() === req.user._id.toString())
      return res.status(400).json({ success: false, message: 'You cannot buy your own listing' });

    let amount = 0;
    let rentDays = 0;

    if (orderType === 'buy') {
      amount = listing.price;
    } else {
      const start = new Date(rentStartDate);
      const end = new Date(rentEndDate);
      rentDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
      if (rentDays < 1)
        return res.status(400).json({ success: false, message: 'Invalid rental period' });
      amount = listing.rentPrice * rentDays;
    }

    const order = await Order.create({
      listing: listingId,
      buyer: req.user._id,
      seller: listing.seller,
      orderType,
      amount,
      rentStartDate: orderType === 'rent' ? rentStartDate : undefined,
      rentEndDate: orderType === 'rent' ? rentEndDate : undefined,
      rentDays: orderType === 'rent' ? rentDays : undefined,
      meetupLocation,
      notes,
    });

    // Mark listing as pending
    listing.status = 'pending';
    await listing.save({ validateBeforeSave: false });

    await order.populate([
      { path: 'listing', select: 'title images price rentPrice' },
      { path: 'seller', select: 'firstName lastName college phone' },
    ]);

    res.status(201).json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/orders/my — buyer's orders
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ buyer: req.user._id })
      .populate('listing', 'title images category')
      .populate('seller', 'firstName lastName college')
      .sort('-createdAt');
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/orders/sales — seller's incoming orders
exports.getMySales = async (req, res) => {
  try {
    const orders = await Order.find({ seller: req.user._id })
      .populate('listing', 'title images category')
      .populate('buyer', 'firstName lastName college')
      .sort('-createdAt');
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/orders/:id/status
exports.updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order)
      return res.status(404).json({ success: false, message: 'Order not found' });

    const isInvolved =
      order.buyer.toString() === req.user._id.toString() ||
      order.seller.toString() === req.user._id.toString() ||
      req.user.role === 'admin';

    if (!isInvolved)
      return res.status(403).json({ success: false, message: 'Not authorized' });

    order.status = req.body.status;

    // If completed, mark listing as sold/rented
    if (req.body.status === 'completed') {
      const newListingStatus = order.orderType === 'buy' ? 'sold' : 'rented';
      await Listing.findByIdAndUpdate(order.listing, { status: newListingStatus });
    }

    // If cancelled, restore listing to active
    if (req.body.status === 'cancelled') {
      await Listing.findByIdAndUpdate(order.listing, { status: 'active' });
    }

    await order.save();
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/orders/:id/review
exports.addReview = async (req, res) => {
  try {
    const { rating, comment, reviewFor } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order || order.status !== 'completed')
      return res.status(400).json({ success: false, message: 'Can only review completed orders' });

    const isBuyer = order.buyer.toString() === req.user._id.toString();
    const isSeller = order.seller.toString() === req.user._id.toString();

    if (isBuyer && reviewFor === 'seller') {
      order.buyerReview = { rating, comment, createdAt: new Date() };
      // Update seller's rating
      const seller = await User.findById(order.seller);
      const newTotal = seller.totalReviews + 1;
      seller.rating = ((seller.rating * seller.totalReviews) + rating) / newTotal;
      seller.totalReviews = newTotal;
      await seller.save({ validateBeforeSave: false });
    } else if (isSeller && reviewFor === 'buyer') {
      order.sellerReview = { rating, comment, createdAt: new Date() };
    } else {
      return res.status(403).json({ success: false, message: 'Not authorized to leave this review' });
    }

    await order.save();
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
