const express = require('express');
const router = express.Router();
const controller = require('../controllers/reviewController');
const { verifyToken, requireRole } = require('../middleware/auth');
router.post('/orders/:orderId', verifyToken, requireRole(['buyer', 'seller', 'admin']), controller.createOrderReview);
router.get('/users/:userId', controller.getUserReviews);
module.exports = router;
