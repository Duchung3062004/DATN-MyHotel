import { body, param, query } from 'express-validator';
import { validate } from '../../middlewares/validation.middleware.js';

const roleValidations = {
  create: [
    body('name')
      .isLength({ min: 1, max: 100 })
      .withMessage('Name must be between 1 and 100 characters')
      .trim(),
    body('description')
      .optional({ nullable: true, checkFalsy: true })
      .isString()
      .withMessage('Description must be a string'),
    body('isActive')
      .optional({ nullable: true })
      .isBoolean()
      .withMessage('isActive must be a boolean')
  ],

  update: [
    param('id')
      .isUUID()
      .withMessage('Invalid role ID'),
    body('name')
      .optional({ nullable: true })
      .isLength({ min: 1, max: 100 })
      .withMessage('Name must be between 1 and 100 characters')
      .trim(),
    body('description')
      .optional({ nullable: true, checkFalsy: true })
      .isString()
      .withMessage('Description must be a string'),
    body('isActive')
      .optional({ nullable: true })
      .isBoolean()
      .withMessage('isActive must be a boolean')
  ],

  getById: [
    param('id')
      .isUUID()
      .withMessage('Invalid role ID')
  ],

  delete: [
    param('id')
      .isUUID()
      .withMessage('Invalid role ID')
  ],

  restore: [
    param('id')
      .isUUID()
      .withMessage('Invalid role ID')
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
    query('search')
      .optional()
      .isString()
      .trim(),
    query('isActive')
      .optional()
      .isBoolean()
      .withMessage('isActive must be a boolean'),
    query('includeDeleted')
      .optional()
      .isBoolean()
      .withMessage('includeDeleted must be a boolean')
  ]
};

export default {
  createRole: validate(roleValidations.create),
  updateRole: validate(roleValidations.update),
  getRoleById: validate(roleValidations.getById),
  deleteRole: validate(roleValidations.delete),
  restoreRole: validate(roleValidations.restore),
  getAllRoles: validate(roleValidations.list)
};

