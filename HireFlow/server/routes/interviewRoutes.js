const express = require('express');
const {
  getInterviews,
  createInterview,
  updateInterview,
  saveFeedback,
  deleteInterview,
} = require('../controllers/interviewController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');
const { createInterviewValidator, feedbackValidator } = require('../validators/interviewValidator');

const router = express.Router();

router.use(protect);

router.get('/', getInterviews);
router.post('/', authorize('admin', 'recruiter'), createInterviewValidator, validate, createInterview);
router.put('/:id', authorize('admin', 'recruiter'), updateInterview);
router.patch('/:id/feedback', authorize('admin', 'recruiter'), feedbackValidator, validate, saveFeedback);
router.delete('/:id', authorize('admin', 'recruiter'), deleteInterview);

module.exports = router;
