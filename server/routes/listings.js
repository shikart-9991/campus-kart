const express = require('express');
const router = express.Router();
const {
  getListings, getListing, createListing,
  updateListing, deleteListing, getUserListings, toggleWishlist,
} = require('../controllers/listingController');
const { protect, optionalAuth } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

router.get('/', optionalAuth, getListings);
router.get('/user/:userId', getUserListings);
router.get('/:id', optionalAuth, getListing);
router.post('/', protect, upload.array('images', 6), createListing);
router.put('/:id', protect, upload.array('images', 6), updateListing);
router.delete('/:id', protect, deleteListing);
router.post('/:id/wishlist', protect, toggleWishlist);

module.exports = router;
