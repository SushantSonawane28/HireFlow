const { body } = require('express-validator');

const createCandidateValidator = [
  body('fullName').trim().notEmpty().withMessage('Candidate full name is required.'),
  body('email').trim().isEmail().withMessage('Valid email is required.').normalizeEmail(),
  body('experienceYears')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Experience years must be 0 or greater.'),
];

module.exports = { createCandidateValidator };
