const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const { verifyToken } = require('../middleware/auth');

router.use(verifyToken);
router.get('/conversations', messageController.getConversations);
router.get('/:partnerId', messageController.getMessagesWithUser);
router.post('/', messageController.sendMessage);

module.exports = router;
