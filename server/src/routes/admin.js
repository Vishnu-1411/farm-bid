const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.use(verifyToken, requireRole(['admin']));

router.get('/overview', adminController.getAdminOverview);
router.get('/users', adminController.getAllUsers);
router.put('/users/:userId/verify', adminController.verifySeller);
router.put('/listings/:listingId/moderate', adminController.moderateListing);
router.get('/orders', adminController.getAllOrders);

module.exports = router;
