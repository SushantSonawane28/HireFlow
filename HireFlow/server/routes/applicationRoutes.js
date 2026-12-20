const express = require('express');
const {
  getApplications,
  createApplication,
  updateApplicationStatus,
  addApplicationNote,
} = require('../controllers/applicationController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');
const { uploadResume } = require('../config/upload');
const {
  createApplicationValidator,
  updateStatusValidator,
  addNoteValidator,
} = require('../validators/applicationValidator');

const router = express.Router();

router.use(protect);

router.get('/', getApplications);
router.post('/', uploadResume.single('resume'), createApplicationValidator, validate, createApplication);
router.patch('/:id/status', authorize('admin', 'recruiter'), updateStatusValidator, validate, updateApplicationStatus);
router.post('/:id/notes', authorize('admin', 'recruiter'), addNoteValidator, validate, addApplicationNote);

module.exports = router;
