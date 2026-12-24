import { body, validationResult } from 'express-validator';

/**
 * Validation middleware factory
 * @param {Array} validations - Array of validation rules
 * @returns {Function} Express middleware
 */
const validate = (validations) => {
  return async (req, res, next) => {
    // Run all validations
    await Promise.all(validations.map(validation => validation.run(req)));

    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      const formattedErrors = errors.array().map(error => ({
        field: error.path || error.param,
        message: error.msg,
        ...(/password|token/i.test(error.path || error.param) ? {} : { value: error.value })
      }));

      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: formattedErrors,
        code: 'VALIDATION_ERROR'
      });
    }

    next();
  };
};


export {
  validate,
};
