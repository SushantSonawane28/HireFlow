const { body } = require('express-validator');

const createJobValidator = [
  body('title').trim().notEmpty().withMessage('Job title is required.'),
  body('department').trim().notEmpty().withMessage('Department is required.'),
  body('description').trim().notEmpty().withMessage('Job description is required.'),
  body('experience').trim().notEmpty().withMessage('Experience requirement is required.'),
  body('location').trim().notEmpty().withMessage('Location is required.'),
  body('deadline').isISO8601().withMessage('Valid application deadline date is required.'),
  body('employmentType')
    .optional()
    .isIn(['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'])
    .withMessage('Invalid employment type.'),
  body('status')
    .optional()
    .isIn(['draft', 'published', 'closed', 'archived'])
    .withMessage('Invalid job status.'),
];

const updateJobValidator = [
  body('title').optional().trim().notEmpty().withMessage('Job title cannot be empty.'),
  body('deadline').optional().isISO8601().withMessage('Valid deadline date is required.'),
  body('employmentType')
    .optional()
    .isIn(['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote']),
  body('status').optional().isIn(['draft', 'published', 'closed', 'archived']),
];

module.exports = { createJobValidator, updateJobValidator };
