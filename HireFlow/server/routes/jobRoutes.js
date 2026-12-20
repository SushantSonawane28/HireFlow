const express = require('express');
const { getJobs, getJobById, createJob, updateJob, deleteJob } = require('../controllers/jobController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');
const { createJobValidator, updateJobValidator } = require('../validators/jobValidator');

const router = express.Router();

router.get('/', optionalAuth, getJobs);
router.get('/:id', optionalAuth, getJobById);
router.post('/', protect, authorize('admin', 'recruiter'), createJobValidator, validate, createJob);
router.put('/:id', protect, authorize('admin', 'recruiter'), updateJobValidator, validate, updateJob);
router.delete('/:id', protect, authorize('admin', 'recruiter'), deleteJob);

module.exports = router;
