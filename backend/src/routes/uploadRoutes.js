
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/uploadController');
const auth = require('../middleware/authMiddleware');

router.post('/', auth, ctrl.uploadFile, ctrl.handleUpload);

module.exports = router;
