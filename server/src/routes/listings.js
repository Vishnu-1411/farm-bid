const express = require('express');
const router = express.Router();
const listingController = require('../controllers/listingController');
const { verifyToken, optionalAuth, requireRole } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/categories', listingController.getCategories);
router.get('/', optionalAuth, listingController.getAllListings);
router.get('/:id', optionalAuth, listingController.getListingById);
router.post('/', verifyToken, requireRole(['seller', 'admin']), upload.array('images', 8), listingController.createListing);
router.put('/:id', verifyToken, requireRole(['seller', 'admin']), listingController.updateListing);
router.delete('/:id', verifyToken, requireRole(['seller', 'admin']), listingController.deleteListing);

module.exports = router;
