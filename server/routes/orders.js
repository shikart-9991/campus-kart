const express = require('express');
const router = express.Router();
const { createOrder, getMyOrders, getMySales, updateOrderStatus, addReview } = require('../controllers/orderController');
const { protect } = require('../middleware/auth');

router.post('/', protect, createOrder);
router.get('/my', protect, getMyOrders);
router.get('/sales', protect, getMySales);
router.put('/:id/status', protect, updateOrderStatus);
router.post('/:id/review', protect, addReview);

module.exports = router;
