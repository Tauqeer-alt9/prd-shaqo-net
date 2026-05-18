const express = require('express');
const router = express.Router();
const tenderController = require('../controllers/tenderController');
const auth = require('../middleware/authMiddleware');
const { isStaffOrAbove } = require('../middleware/roleMiddleware');

// Public Search Routes
router.get('/', tenderController.getTenders);
router.get('/:id', tenderController.getTenderById);

// Protected Operations (Staff/Admin only)
router.post('/', auth, isStaffOrAbove, tenderController.createTender);
router.put('/:id', auth, isStaffOrAbove, tenderController.updateTender);
router.delete('/:id', auth, isStaffOrAbove, tenderController.deleteTender);

module.exports = router;
