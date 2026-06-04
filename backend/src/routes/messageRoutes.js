
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/messageController');
const auth = require('../middleware/authMiddleware');

router.get('/conversations', auth, ctrl.getConversations);
router.get('/:userId', auth, ctrl.getMessages);
router.post('/send', auth, ctrl.sendMessage);
router.put('/:id/read', auth, ctrl.markRead);
router.put('/:id', auth, ctrl.editMessage);
router.delete('/:id', auth, ctrl.deleteMessage);

module.exports = router;
