const express = require('express');
const router = express.Router();
const { verifyToken, requireRole } = require('../middleware/auth');
const controller = require('../controllers/deliveryController');

router.use(verifyToken);
router.get('/jobs', requireRole(['delivery_partner']), controller.getPartnerJobs);
router.post('/orders/:orderId/claim', requireRole(['delivery_partner']), controller.claimJob);
router.post('/orders/:orderId/start', requireRole(['delivery_partner']), controller.startDelivery);
router.put('/orders/:orderId/location', requireRole(['delivery_partner']), controller.updateLocation);
router.put('/orders/:orderId/destination', requireRole(['buyer']), controller.saveDestination);
router.get('/orders/:orderId/tracking', controller.getTracking);

module.exports = router;
