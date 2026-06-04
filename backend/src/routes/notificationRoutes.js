
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/notificationController');
const auth = require('../middleware/authMiddleware');

router.get('/', auth, ctrl.getNotifications);
router.put('/:id/read', auth, ctrl.markRead);
router.put('/read-all', auth, ctrl.markAllRead);

module.exports = router;
