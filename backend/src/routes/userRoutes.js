const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/authMiddleware');
const { isSuperAdmin } = require('../middleware/roleMiddleware');

// Public Auth Routes
router.post('/login', userController.login);
router.post('/register', userController.register);

// Protected Users CRUD & Stats (Secured with JWT and Roles)
router.get('/stats', auth, userController.getStats);
router.get('/table/:tableName', auth, userController.getTableData);
router.delete('/table/:tableName/:id', auth, isSuperAdmin, userController.deleteTableRecord);
router.get('/profile/:id', auth, userController.getProfile);
router.get('/candidates', auth, userController.getCandidates);

// Admin-Only Routes
router.get('/', auth, isSuperAdmin, userController.getUsers);
router.post('/', auth, isSuperAdmin, userController.createUser);
router.put('/:id', auth, isSuperAdmin, userController.updateUser);
router.delete('/:id', auth, isSuperAdmin, userController.deleteUser);

module.exports = router;
