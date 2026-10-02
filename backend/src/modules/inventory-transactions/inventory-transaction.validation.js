import { body, param, query } from 'express-validator';
import { validate } from '../../middlewares/validation.middleware.js';

const inventoryTransactionValidations = {
  create: [
    body('inventoryId')
      .isUUID()
      .withMessage('Invalid inventory ID'),
    body('quantity')
      .isInt({ min: 1 })
      .withMessage('Quantity must be a positive integer'),
    body('transaction_type')
      .isIn(['IN', 'OUT'])
      .withMessage('Transaction type must be IN or OUT'),
    body('notes')
      .optional({ nullable: true, checkFalsy: true })
      .isString()
      .trim(),
    body('staffId')
      .optional({ nullable: true })
      .isUUID()
      .withMessage('Invalid staff ID'),
    body('bookingChargeId')
      .optional({ nullable: true, checkFalsy: true })
      .isUUID()
      .withMessage('Invalid booking charge ID')
  ],

  update: [
    param('id')
      .isUUID()
      .withMessage('Invalid inventory transaction ID'),
    body('quantity')
      .optional({ nullable: true })
      .isInt({ min: 1 })
      .withMessage('Quantity must be a positive integer'),
    body('notes')
      .optional({ nullable: true, checkFalsy: true })
      .isString()
      .trim()
  ],

  getById: [
    param('id')
      .isUUID()
      .withMessage('Invalid inventory transaction ID')
  ],

  delete: [
    param('id')
      .isUUID()
      .withMessage('Invalid inventory transaction ID')
  ],

  restore: [
    param('id')
      .isUUID()
      .withMessage('Invalid inventory transaction ID')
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
    query('inventoryId')
      .optional()
      .isUUID()
      .withMessage('Invalid inventory ID'),
    query('transaction_type')
      .optional()
      .isIn(['IN', 'OUT'])
      .withMessage('Invalid transaction type'),
    query('includeDeleted')
      .optional()
      .isBoolean()
      .withMessage('includeDeleted must be a boolean')
  ]
};

export default {
  createInventoryTransaction: validate(inventoryTransactionValidations.create),
  updateInventoryTransaction: validate(inventoryTransactionValidations.update),
  getInventoryTransactionById: validate(inventoryTransactionValidations.getById),
  deleteInventoryTransaction: validate(inventoryTransactionValidations.delete),
  restoreInventoryTransaction: validate(inventoryTransactionValidations.restore),
  getAllInventoryTransactions: validate(inventoryTransactionValidations.list)
};

