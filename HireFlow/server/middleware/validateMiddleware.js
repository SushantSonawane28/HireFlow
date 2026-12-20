const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

const validate = (req, _res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const formatted = result.array().map((e) => ({ field: e.path, message: e.msg }));
    return next(new AppError(formatted[0].message, 400, formatted));
  }
  next();
};

module.exports = validate;
