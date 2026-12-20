const express = require('express');
const {
  getMyProfile,
  updateMyProfile,
  uploadMyResume,
  getCandidates,
  getCandidateById,
  createCandidate,
  updateCandidate,
  uploadCandidateResume,
  deleteCandidate,
} = require('../controllers/candidateController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');
const { uploadResume } = require('../config/upload');
const { createCandidateValidator } = require('../validators/candidateValidator');

const router = express.Router();

router.use(protect);

// Candidate self-service routes (must come before /:id)
router.get('/me', authorize('candidate'), getMyProfile);
router.put('/me', authorize('candidate'), updateMyProfile);
router.post('/me/resume', authorize('candidate'), uploadResume.single('resume'), uploadMyResume);

// Admin & Recruiter management routes
router.get('/', authorize('admin', 'recruiter'), getCandidates);
router.get('/:id', authorize('admin', 'recruiter'), getCandidateById);
router.post('/', authorize('admin', 'recruiter'), createCandidateValidator, validate, createCandidate);
router.put('/:id', authorize('admin', 'recruiter'), updateCandidate);
router.post('/:id/resume', authorize('admin', 'recruiter'), uploadResume.single('resume'), uploadCandidateResume);
router.delete('/:id', authorize('admin', 'recruiter'), deleteCandidate);

module.exports = router;
