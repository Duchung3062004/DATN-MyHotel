import { body, param, query } from 'express-validator';
import { validate } from '../../middlewares/validation.middleware.js';

const inventoryValidations = {
  create: [
    body('hotelId')
      .isUUID()
      .withMessage('Invalid hotel ID'),
    body('supplyItemId')
      .isUUID()
      .withMessage('Invalid supply item ID'),
    body('quantity')
      .isInt({ min: 0 })
      .withMessage('Quantity must be a non-negative integer'),
    body('location')
      .optional({ nullable: true, checkFalsy: true })
      .isLength({ max: 100 })
      .withMessage('Location must not exceed 100 characters')
      .trim(),
    body('minQuantity')
      .optional({ nullable: true })
      .isInt({ min: 0 })
      .withMessage('minQuantity must be a non-negative integer')
  ],

  update: [
    param('id')
      .isUUID()
      .withMessage('Invalid inventory ID'),
    body('quantity')
      .optional({ nullable: true })
      .isInt({ min: 0 })
      .withMessage('Quantity must be a non-negative integer'),
    body('location')
      .optional({ nullable: true, checkFalsy: true })
      .isLength({ max: 100 })
      .withMessage('Location must not exceed 100 characters')
      .trim(),
    body('minQuantity')
      .optional({ nullable: true })
      .isInt({ min: 0 })
      .withMessage('minQuantity must be a non-negative integer')
  ],

  getById: [
    param('id')
      .isUUID()
      .withMessage('Invalid inventory ID')
  ],

  delete: [
    param('id')
      .isUUID()
      .withMessage('Invalid inventory ID')
  ],

  restore: [
    param('id')
      .isUUID()
      .withMessage('Invalid inventory ID')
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
    query('hotelId')
      .optional()
      .isUUID()
      .withMessage('Invalid hotel ID'),
    query('supplyItemId')
      .optional()
      .isUUID()
      .withMessage('Invalid supply item ID'),
    query('includeDeleted')
      .optional()
      .isBoolean()
      .withMessage('includeDeleted must be a boolean')
  ]
};

export default {
  createInventory: validate(inventoryValidations.create),
  updateInventory: validate(inventoryValidations.update),
  getInventoryById: validate(inventoryValidations.getById),
  deleteInventory: validate(inventoryValidations.delete),
  restoreInventory: validate(inventoryValidations.restore),
  getAllInventories: validate(inventoryValidations.list)
};

