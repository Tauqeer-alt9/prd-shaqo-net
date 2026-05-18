const express = require('express');
const router = express.Router();
const blogController = require('../controllers/blogController');
const auth = require('../middleware/authMiddleware');
const { isStaffOrAbove } = require('../middleware/roleMiddleware');

// Public Search Routes
router.get('/', blogController.getBlogs);
router.get('/:id', blogController.getBlogById);

// Protected Operations (Staff/Admin only)
router.post('/', auth, isStaffOrAbove, blogController.createBlog);
router.put('/:id', auth, isStaffOrAbove, blogController.updateBlog);
router.delete('/:id', auth, isStaffOrAbove, blogController.deleteBlog);

module.exports = router;
