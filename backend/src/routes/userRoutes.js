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
router.post('/profile/update', auth, userController.updateProfile);
router.get('/candidates', auth, userController.getCandidates);

// Admin-Only Routes
router.get('/', auth, isSuperAdmin, userController.getUsers);
router.post('/', auth, isSuperAdmin, userController.createUser);
router.put('/:id', auth, isSuperAdmin, userController.updateUser);
router.delete('/:id', auth, isSuperAdmin, userController.deleteUser);

router.post('/forgot-password', userController.forgotPassword);
router.post('/reset-password', userController.resetPassword);

router.post('/report', require('../middleware/authMiddleware'), async (req, res) => {
    try {
        const { target_type, target_id, reason } = req.body;
        await require('../config/db').query('INSERT INTO reports (reporter_id, target_type, target_id, reason) VALUES (?, ?, ?, ?)', 
            [req.user.id, target_type, target_id, reason]);
        res.json({message: 'Report submitted'});
    } catch(err) { res.status(500).json({error: err.message}); }
});
module.exports = router;

