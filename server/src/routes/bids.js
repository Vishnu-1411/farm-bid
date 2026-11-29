const express = require('express');
const router = express.Router();
const bidController = require('../controllers/bidController');
const { verifyToken } = require('../middleware/auth');

router.post('/:listingId', verifyToken, bidController.placeBid);
router.get('/:listingId', bidController.getBidsByListing);

module.exports = router;
