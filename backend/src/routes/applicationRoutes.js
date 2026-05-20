const express = require('express');
const router = express.Router();
const appController = require('../controllers/applicationController');
const auth = require('../middleware/authMiddleware');
const { isSuperAdmin } = require('../middleware/roleMiddleware');

// Protected endpoints (require auth)
router.get('/mine', auth, appController.getMyApplications);
router.get('/stats', auth, appController.getApplicationStats);
router.post('/', auth, appController.applyForJob);
router.put('/:id', auth, appController.updateApplication);
router.put('/:id/withdraw', auth, appController.withdrawApplication);

// Admin/staff endpoints
router.get('/', auth, appController.getAllApplications);
router.get('/:id', auth, appController.getApplicationById);

module.exports = router;
