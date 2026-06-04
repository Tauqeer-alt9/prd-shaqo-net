
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/interviewController');
const auth = require('../middleware/authMiddleware');

router.post('/schedule', auth, ctrl.schedule);
router.get('/', auth, ctrl.getInterviews);

module.exports = router;
