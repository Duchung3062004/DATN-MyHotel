import { body, param, query } from 'express-validator';
import { validate } from '../../middlewares/validation.middleware.js';

const expenseVoucherValidations = {
  create: [
    body('hotelId')
      .isUUID()
      .withMessage('Invalid hotel ID'),
    body('staffId')
      .isUUID()
      .withMessage('Invalid staff ID'),
    body('amount')
      .isFloat({ min: 0.01 })
      .withMessage('Amount must be greater than 0'),
    body('description')
      .optional({ nullable: true, checkFalsy: true })
      .isString()
      .trim()
  ],

  update: [
    param('id')
      .isUUID()
      .withMessage('Invalid expense voucher ID'),
    body('amount')
      .optional({ nullable: true })
      .isFloat({ min: 0.01 })
      .withMessage('Amount must be greater than 0'),
    body('description')
      .optional({ nullable: true, checkFalsy: true })
      .isString()
      .trim()
  ],

  getById: [
    param('id')
      .isUUID()
      .withMessage('Invalid expense voucher ID')
  ],

  delete: [
    param('id')
      .isUUID()
      .withMessage('Invalid expense voucher ID')
  ],

  restore: [
    param('id')
      .isUUID()
      .withMessage('Invalid expense voucher ID')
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
    query('staffId')
      .optional()
      .isUUID()
      .withMessage('Invalid staff ID'),
    query('includeDeleted')
      .optional()
      .isBoolean()
      .withMessage('includeDeleted must be a boolean')
  ]
};

export default {
  createExpenseVoucher: validate(expenseVoucherValidations.create),
  updateExpenseVoucher: validate(expenseVoucherValidations.update),
  getExpenseVoucherById: validate(expenseVoucherValidations.getById),
  deleteExpenseVoucher: validate(expenseVoucherValidations.delete),
  restoreExpenseVoucher: validate(expenseVoucherValidations.restore),
  getAllExpenseVouchers: validate(expenseVoucherValidations.list)
};

