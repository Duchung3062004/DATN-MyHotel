import { body } from 'express-validator';
import { validate } from '../../middlewares/validation.middleware.js';

/**
 * Common validation rules
 */
const commonValidations = {
  email: body('email')
    .isEmail()
    .withMessage('Email must be a valid email address')
    .normalizeEmail()
    .trim(),

  password: body('password')
    .isLength({ min: 2, max: 128 })
    .withMessage('Password must be between 2 and 128 characters'),

  fullName: body('fullName')
    .isLength({ min: 1, max: 50 })
    .withMessage('Full name must be between 1 and 50 characters')
    .trim(),

  phone: body('phone')
    .optional({ nullable: true, checkFalsy: true })
    .isLength({ max: 20 })
    .withMessage('Phone number must not exceed 20 characters')
    .trim(),

  role_id: body('role_id')
    .optional({ nullable: true })
    .isUUID()
    .withMessage('Invalid role ID'),

  token: body('token')
    .isLength({ min: 1 })
    .withMessage('Token is required')
    .trim()
};

/**
* Auth-specific validation rules
*/
const authValidations = {
  register: [
    commonValidations.email,
    commonValidations.password,
    commonValidations.fullName,
    commonValidations.phone,
  ],

  login: [
    commonValidations.email,
    body('password')
      .notEmpty()
      .withMessage('Password is required')
  ],

  resetPassword: [
    body('userId').isUUID(),
    commonValidations.token,
    body('password').isLength({ min: 6, max: 72 })
  ],

  changePassword: [
    body('currentPassword')
      .notEmpty()
      .withMessage('Current password is required'),
    body('newPassword')
      .isLength({ min: 2, max: 128 })
      .withMessage('New password must be between 2 and 128 characters')
  ],

};

export default {
  // Register validation
  register: validate(authValidations.register),

  // Login validation
  login: validate(authValidations.login),

  // Reset password validation
  resetPassword: validate(authValidations.resetPassword),

  // Change password validation
  changePassword: validate(authValidations.changePassword),
};
