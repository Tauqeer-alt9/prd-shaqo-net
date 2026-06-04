const express = require('express');
const router = express.Router();
const recruiterController = require('../controllers/recruiterController');
const auth = require('../middleware/authMiddleware');

router.get('/dashboard', auth, recruiterController.getDashboardStats);
router.get('/applicants', auth, recruiterController.getApplicants);

module.exports = router;

router.get('/jobs', auth, recruiterController.getJobs);
router.get('/company', auth, recruiterController.getCompanyProfile);
router.put('/company', auth, recruiterController.updateCompanyProfile);
router.get('/talents', auth, recruiterController.getTalents);
router.post('/saved-candidates', auth, recruiterController.saveCandidate);

router.get('/applications', auth, recruiterController.getApplicationsList);
router.get('/applications/:id', auth, recruiterController.getApplicationById);
router.put('/applications/:id/status', auth, recruiterController.updateApplicationStatus);

router.put('/jobs/:id', auth, recruiterController.updateJob);
router.delete('/jobs/:id', auth, recruiterController.deleteJob);
router.put('/jobs/:id/pause', auth, recruiterController.pauseJob);
router.put('/jobs/:id/reopen', auth, recruiterController.reopenJob);
router.post('/jobs/:id/duplicate', auth, recruiterController.duplicateJob);

router.put('/company/advanced', auth, recruiterController.updateCompanyProfileAdvanced);

// Public route attached to recruiterRoutes for simplicity (usually it'd be public Routes)
router.get('/public-company/:id', recruiterController.getPublicCompany);

router.get('/saved-candidates', auth, recruiterController.getSavedCandidates);
router.delete('/saved-candidates/:candidateId', auth, recruiterController.deleteSavedCandidate);
