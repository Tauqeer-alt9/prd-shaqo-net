const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

// Auth Routes
router.post('/login', userController.login);
router.post('/register', userController.createUser);

// CRUD Routes
router.get('/', userController.getUsers);
router.get('/:id', userController.getProfile);
router.put('/:id', userController.updateUser);
router.delete('/:id', userController.deleteUser);

module.exports = router;
