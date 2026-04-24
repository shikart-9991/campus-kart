// NEW FILE: server/routes/ai.js

const express = require('express');
const router  = express.Router();
const {
  generateDescription,
  suggestPrice,
  listingChat,
  smartSearch,
} = require('../controllers/aiController');
const { protect, optionalAuth } = require('../middleware/auth');

// Generate description — requires login (prevents abuse)
router.post('/generate-description', protect, generateDescription);

// Suggest price — requires login
router.post('/suggest-price', protect, suggestPrice);

// Listing chatbot — optional auth (guests can ask too)
router.post('/chat', optionalAuth, listingChat);

// Smart search — optional auth
router.post('/smart-search', optionalAuth, smartSearch);

module.exports = router;
