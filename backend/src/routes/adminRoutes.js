
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/adminController');
const auth = require('../middleware/authMiddleware');

router.use(auth);
router.use(ctrl.requireAdmin);

router.get('/dashboard', ctrl.getDashboard);
router.get('/users', ctrl.getUsers);
router.put('/users/:id/status', ctrl.updateUserStatus);
router.delete('/users/:id', ctrl.deleteUser);
router.get('/companies', ctrl.getCompanies);
router.put('/companies/:id/status', ctrl.updateCompanyStatus);
router.get('/jobs', ctrl.getJobs);
router.put('/jobs/:id/status', ctrl.updateJobStatus);
router.get('/reports', ctrl.getReports);
router.put('/reports/:id/status', ctrl.updateReportStatus);
router.get('/settings', ctrl.getSettings);
router.put('/settings', ctrl.updateSettings);
router.get('/analytics', ctrl.getAnalytics);

module.exports = router;
