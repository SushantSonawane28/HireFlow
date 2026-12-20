const { body } = require('express-validator');
const Application = require('../models/Application');

const createApplicationValidator = [
  body('job').isMongoId().withMessage('Valid job ID is required.'),
  body('candidate').optional().isMongoId().withMessage('Valid candidate ID is required.'),
];

const updateStatusValidator = [
  body('status')
    .isIn(Application.STATUSES)
    .withMessage(`Status must be one of: ${Application.STATUSES.join(', ')}`),
];

const addNoteValidator = [
  body('text').trim().notEmpty().withMessage('Note text cannot be empty.').isLength({ max: 1000 }),
];

module.exports = { createApplicationValidator, updateStatusValidator, addNoteValidator };
