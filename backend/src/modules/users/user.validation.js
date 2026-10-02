import { body, param, query } from 'express-validator';
import { validate } from '../../middlewares/validation.middleware.js';

const userValidations = {
  create: [
    body('fullName')
      .notEmpty()
      .withMessage('Full name is required')
      .isLength({ min: 1, max: 50 })
      .withMessage('Full name must be between 1 and 50 characters')
      .trim(),
    body('email')
      .notEmpty()
      .withMessage('Email is required')
      .isEmail()
      .withMessage('Email must be a valid email address')
      .normalizeEmail()
      .trim(),
    body('password')
      .notEmpty()
      .withMessage('Password is required')
      .isLength({ min: 6, max: 255 })
      .withMessage('Password must be between 6 and 255 characters'),
    body('phone')
      .optional({ nullable: true, checkFalsy: true })
      .isLength({ max: 20 })
      .withMessage('Phone number must not exceed 20 characters')
      .trim(),
    body('role_id')
      .notEmpty()
      .withMessage('Role ID is required')
      .isUUID()
      .withMessage('Invalid role ID')
  ],

  update: [
    param('id')
      .isUUID()
      .withMessage('Invalid user ID'),
    body('fullName')
      .optional({ nullable: true })
      .isLength({ min: 1, max: 50 })
      .withMessage('Full name must be between 1 and 50 characters')
      .trim(),
    body('email')
      .optional({ nullable: true })
      .isEmail()
      .withMessage('Email must be a valid email address')
      .normalizeEmail()
      .trim(),
    body('phone')
      .optional({ nullable: true, checkFalsy: true })
      .isLength({ max: 20 })
      .withMessage('Phone number must not exceed 20 characters')
      .trim(),
    body('role_id')
      .optional({ nullable: true })
      .isUUID()
      .withMessage('Invalid role ID')
  ],

  getById: [
    param('id')
      .isUUID()
      .withMessage('Invalid user ID')
  ],

  delete: [
    param('id')
      .isUUID()
      .withMessage('Invalid user ID')
  ],

  list: [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100'),
    query('role_id')
      .optional()
      .isUUID()
      .withMessage('Invalid role ID'),
    query('search')
      .optional()
      .isString()
      .trim(),
    query('includeDeleted')
      .optional()
      .isBoolean()
      .withMessage('includeDeleted must be a boolean')
  ]
};

export default {
  createUser: validate(userValidations.create),
  updateUser: validate(userValidations.update),
  getUserById: validate(userValidations.getById),
  deleteUser: validate(userValidations.delete),
  getAllUsers: validate(userValidations.list)
};
