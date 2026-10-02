import { body, param, query } from 'express-validator';
import { validate } from '../../middlewares/validation.middleware.js';

const voucherValidations = {
  create: [
    body('code')
      .isLength({ min: 1, max: 30 })
      .withMessage('Code must be between 1 and 30 characters')
      .trim(),
    body('name')
      .optional({ nullable: true, checkFalsy: true })
      .isLength({ max: 120 })
      .withMessage('Name must not exceed 120 characters'),
    body('discountType')
      .isIn(['PERCENT', 'FIXED'])
      .withMessage('Discount type must be PERCENT or FIXED'),
    body('discountValue')
      .isFloat({ min: 0.01 })
      .withMessage('Discount value must be greater than 0'),
    body('maxDiscount')
      .optional({ nullable: true })
      .isFloat({ min: 0 })
      .withMessage('Max discount must be a positive number'),
    body('minOrderAmount')
      .optional({ nullable: true })
      .isFloat({ min: 0 })
      .withMessage('Min order amount must be a positive number'),
    body('appliesTo')
      .optional({ nullable: true })
      .isIn(['ROOM', 'EXTRA', 'TOTAL'])
      .withMessage('Applies to must be ROOM, EXTRA, or TOTAL'),
    body('hotelId')
      .optional({ nullable: true })
      .isUUID()
      .withMessage('Invalid hotel ID')
  ],

  update: [
    param('id')
      .isUUID()
      .withMessage('Invalid voucher ID'),
    body('code')
      .optional({ nullable: true })
      .isLength({ min: 1, max: 30 })
      .withMessage('Code must be between 1 and 30 characters')
      .trim(),
    body('name')
      .optional({ nullable: true, checkFalsy: true })
      .isLength({ max: 120 })
      .withMessage('Name must not exceed 120 characters'),
    body('discountType')
      .optional({ nullable: true })
      .isIn(['PERCENT', 'FIXED'])
      .withMessage('Discount type must be PERCENT or FIXED'),
    body('discountValue')
      .optional({ nullable: true })
      .isFloat({ min: 0.01 })
      .withMessage('Discount value must be greater than 0'),
    body('isActive')
      .optional({ nullable: true })
      .isBoolean()
      .withMessage('isActive must be a boolean')
  ],

  getById: [
    param('id')
      .isUUID()
      .withMessage('Invalid voucher ID')
  ],

  delete: [
    param('id')
      .isUUID()
      .withMessage('Invalid voucher ID')
  ],

  restore: [
    param('id')
      .isUUID()
      .withMessage('Invalid voucher ID')
  ],

  apply: [
    param('bookingId')
      .isUUID()
      .withMessage('Invalid booking ID'),
    body('voucherCode')
      .isLength({ min: 1 })
      .withMessage('Voucher code is required')
      .trim()
  ],

  remove: [
    param('bookingId')
      .isUUID()
      .withMessage('Invalid booking ID')
  ],

  select: [
    query('userId')
      .isLength({ min: 31 })
      .withMessage('Invalid user ID'),
    query('hotelId')
      .isLength({ min: 31 })
      .withMessage('Invalid hotel ID')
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
    query('hotelId')
      .optional()
      .isUUID()
      .withMessage('Invalid hotel ID'),
    query('includeDeleted')
      .optional()
      .isBoolean()
      .withMessage('includeDeleted must be a boolean')
  ]
};

export default {
  createVoucher: validate(voucherValidations.create),
  updateVoucher: validate(voucherValidations.update),
  getVoucherById: validate(voucherValidations.getById),
  deleteVoucher: validate(voucherValidations.delete),
  restoreVoucher: validate(voucherValidations.restore),
  applyVoucher: validate(voucherValidations.apply),
  removeVoucher: validate(voucherValidations.remove),
  getAllVouchers: validate(voucherValidations.list),
  selectVouchers: validate(voucherValidations.select)
};

