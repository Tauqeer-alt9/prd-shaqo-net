const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const auth = require('../middleware/authMiddleware');
const { isMarketplaceAdminOrAbove } = require('../middleware/roleMiddleware');

// Public endpoints
router.get('/live/events', productController.productEventsHandler);
router.get('/', productController.getProducts);
router.get('/:id', productController.getProductById);
router.get('/:id/images', productController.getProductImages);

// Protected endpoints (Marketplace Admin or Super Admin)
// Uses multer middleware for multipart/form-data file uploads
router.post('/', auth, isMarketplaceAdminOrAbove, productController.uploadMiddleware, productController.createProduct);
router.delete('/:id', auth, isMarketplaceAdminOrAbove, productController.deleteProduct);

module.exports = router;
