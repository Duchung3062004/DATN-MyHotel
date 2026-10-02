import { body, param, query } from 'express-validator';
import { validate } from '../../middlewares/validation.middleware.js';

const voucherUsageValidations = {
  create: [
    body('voucherId')
      .isUUID()
      .withMessage('Invalid voucher ID'),
    body('userId')
      .isUUID()
      .withMessage('Invalid user ID'),
    body('bookingId')
      .isUUID()
      .withMessage('Invalid booking ID'),
    body('usedAt')
      .optional({ nullable: true })
      .isISO8601()
      .withMessage('usedAt must be a valid date')
  ],

  update: [
    param('id')
      .isUUID()
      .withMessage('Invalid voucher usage ID'),
    body('voucherId')
      .optional({ nullable: true })
      .isUUID()
      .withMessage('Invalid voucher ID'),
    body('userId')
      .optional({ nullable: true })
      .isUUID()
      .withMessage('Invalid user ID'),
    body('bookingId')
      .optional({ nullable: true })
      .isUUID()
      .withMessage('Invalid booking ID'),
    body('usedAt')
      .optional({ nullable: true })
      .isISO8601()
      .withMessage('usedAt must be a valid date')
  ],

  getById: [
    param('id')
      .isUUID()
      .withMessage('Invalid voucher usage ID')
  ],

  delete: [
    param('id')
      .isUUID()
      .withMessage('Invalid voucher usage ID')
  ],

  restore: [
    param('id')
      .isUUID()
      .withMessage('Invalid voucher usage ID')
  ],

  getUsageCountByVoucher: [
    param('voucherId')
      .isUUID()
      .withMessage('Invalid voucher ID')
  ],

  checkUserUsedVoucher: [
    param('userId')
      .isUUID()
      .withMessage('Invalid user ID'),
    param('voucherId')
      .isUUID()
      .withMessage('Invalid voucher ID')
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
    query('voucherId')
      .optional()
      .isUUID()
      .withMessage('Invalid voucher ID'),
    query('userId')
      .optional()
      .isUUID()
      .withMessage('Invalid user ID'),
    query('bookingId')
      .optional()
      .isUUID()
      .withMessage('Invalid booking ID'),
    query('includeDeleted')
      .optional()
      .isBoolean()
      .withMessage('includeDeleted must be a boolean')
  ]
};

export default {
  createVoucherUsage: validate(voucherUsageValidations.create),
  updateVoucherUsage: validate(voucherUsageValidations.update),
  getVoucherUsageById: validate(voucherUsageValidations.getById),
  deleteVoucherUsage: validate(voucherUsageValidations.delete),
  restoreVoucherUsage: validate(voucherUsageValidations.restore),
  getUsageCountByVoucher: validate(voucherUsageValidations.getUsageCountByVoucher),
  checkUserUsedVoucher: validate(voucherUsageValidations.checkUserUsedVoucher),
  getAllVoucherUsages: validate(voucherUsageValidations.list)
};
