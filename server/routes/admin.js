const express = require('express');
const router = express.Router();
const {
  getDashboardStats, getUsers, updateUser,
  getListings, moderateListing, getFeedback, replyFeedback, getDemands,
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly); // all admin routes require auth + admin role

router.get('/stats', getDashboardStats);
router.get('/users', getUsers);
router.put('/users/:id', updateUser);
router.get('/listings', getListings);
router.put('/listings/:id', moderateListing);
router.get('/feedback', getFeedback);
router.put('/feedback/:id', replyFeedback);
router.get('/demands', getDemands);

module.exports = router;
