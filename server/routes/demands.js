// demands.js
const express = require('express');
const router = express.Router();
const { getDemands, createDemand, updateDemandStatus, deleteDemand, getMyDemands } = require('../controllers/demandController');
const { protect } = require('../middleware/auth');

router.get('/', getDemands);
router.get('/my', protect, getMyDemands);
router.post('/', protect, createDemand);
router.put('/:id/status', protect, updateDemandStatus);
router.delete('/:id', protect, deleteDemand);

module.exports = router;
