const { body } = require('express-validator');

const createInterviewValidator = [
  body('candidate').isMongoId().withMessage('Valid candidate ID is required.'),
  body('job').isMongoId().withMessage('Valid job ID is required.'),
  body('scheduledAt').isISO8601().withMessage('Valid interview date and time are required.'),
  body('type').isIn(['Technical', 'HR', 'Managerial']).withMessage('Invalid interview type.'),
  body('interviewerName').trim().notEmpty().withMessage('Interviewer name is required.'),
  body('durationMinutes').optional().isInt({ min: 15, max: 240 }),
];

const feedbackValidator = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5.'),
  body('recommendation')
    .optional()
    .isIn(['Strong Hire', 'Hire', 'Hold', 'No Hire', '']),
];

module.exports = { createInterviewValidator, feedbackValidator };
