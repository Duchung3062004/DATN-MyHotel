import { body, param, query } from 'express-validator';
import { validate } from '../../middlewares/validation.middleware.js';

const supplyItemValidations = {
  create: [
    body('name')
      .isLength({ min: 1, max: 100 })
      .withMessage('Name must be between 1 and 100 characters')
      .trim(),
    body('category')
      .optional({ nullable: true, checkFalsy: true })
      .isLength({ max: 50 })
      .withMessage('Category must not exceed 50 characters')
      .trim(),
    body('unit')
      .isLength({ min: 1, max: 20 })
      .withMessage('Unit must be between 1 and 20 characters')
      .trim(),
    body('itemType')
      .optional({ nullable: true })
      .isIn(['PRODUCT', 'SERVICE', 'FEE'])
      .withMessage('itemType must be PRODUCT, SERVICE, or FEE')
  ],

  update: [
    param('id')
      .isUUID()
      .withMessage('Invalid supply item ID'),
    body('name')
      .optional({ nullable: true })
      .isLength({ min: 1, max: 100 })
      .withMessage('Name must be between 1 and 100 characters')
      .trim(),
    body('category')
      .optional({ nullable: true, checkFalsy: true })
      .isLength({ max: 50 })
      .withMessage('Category must not exceed 50 characters')
      .trim(),
    body('unit')
      .optional({ nullable: true })
      .isLength({ min: 1, max: 20 })
      .withMessage('Unit must be between 1 and 20 characters')
      .trim(),
    body('itemType')
      .optional({ nullable: true })
      .isIn(['PRODUCT', 'SERVICE', 'FEE'])
      .withMessage('itemType must be PRODUCT, SERVICE, or FEE')
  ],

  getById: [
    param('id')
      .isUUID()
      .withMessage('Invalid supply item ID')
  ],

  delete: [
    param('id')
      .isUUID()
      .withMessage('Invalid supply item ID')
  ],

  restore: [
    param('id')
      .isUUID()
      .withMessage('Invalid supply item ID')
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
    query('category')
      .optional()
      .isString()
      .trim(),
    query('itemType')
      .optional()
      .isIn(['PRODUCT', 'SERVICE', 'FEE'])
      .withMessage('Invalid itemType'),
    query('includeDeleted')
      .optional()
      .isBoolean()
      .withMessage('includeDeleted must be a boolean')
  ]
};

export default {
  createSupplyItem: validate(supplyItemValidations.create),
  updateSupplyItem: validate(supplyItemValidations.update),
  getSupplyItemById: validate(supplyItemValidations.getById),
  deleteSupplyItem: validate(supplyItemValidations.delete),
  restoreSupplyItem: validate(supplyItemValidations.restore),
  getAllSupplyItems: validate(supplyItemValidations.list)
};

