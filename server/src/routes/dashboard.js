const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/seller', verifyToken, requireRole(['seller', 'admin']), dashboardController.getSellerDashboard);
router.get('/buyer', verifyToken, dashboardController.getBuyerDashboard);
router.put('/orders/:orderId/status', verifyToken, dashboardController.updateOrderStatus);

module.exports = router;
