const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');
const auth = require('../middleware/authMiddleware');
const { isEmployerOrAbove, isCandidate, isStaffOrAbove } = require('../middleware/roleMiddleware');

// Public Search Routes
router.get('/', jobController.getJobs);

router.get('/types/all', jobController.getJobTypes);
router.post('/types/add', auth, jobController.addJobType);

router.get('/:id', jobController.getJobById);

// Protected Operations
router.post('/', auth, isEmployerOrAbove, jobController.createJob);
router.put('/:id', auth, isEmployerOrAbove, jobController.updateJob);
router.delete('/:id', auth, isEmployerOrAbove, jobController.deleteJob);

// Applications Operations
router.post('/:id/apply', auth, isCandidate, jobController.applyJob);
router.get('/admin/applicants', auth, isEmployerOrAbove, jobController.getApplicants);
router.get('/my/applications', auth, isCandidate, jobController.getMyApplications);

module.exports = router;
