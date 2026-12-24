import { body, param, query } from 'express-validator';
import { validate } from '../../middlewares/validation.middleware.js';

const bookingChargeValidations = {
  batch: [
    body('bookingId').isUUID(),
    body('items').isArray({ min: 1, max: 100 }),
    body('items.*.hotelItemId').isUUID(),
    body('items.*.quantity').isFloat({ min: 0.01 }),
    body('items.*.supplyItemId').optional({ nullable: true }).isUUID()
  ],
  create: [
    body('bookingId')
      .isLength({ min: 31 })
      .withMessage('Invalid booking ID'),
    body('hotelItemId')
      .isLength({ min: 31 })
      .withMessage('Invalid hotel item ID'),
    body('quantity')
      .isFloat({ min: 0.01 })
      .withMessage('Quantity must be greater than 0'),
    body('supplyItemId')
      .optional({ nullable: true, checkFalsy: true })
      .isLength({ min: 31 })
      .withMessage('Invalid supply item ID'),
    body('staffId')
      .optional({ nullable: true, checkFalsy: true })
      .isLength({ min: 31 })
      .withMessage('Invalid staff ID')
  ],

  update: [
    param('id')
      .isLength({ min: 31 })
      .withMessage('Invalid booking charge ID'),
    body('quantity')
      .optional({ nullable: true })
      .isFloat({ min: 0.01 })
      .withMessage('Quantity must be greater than 0'),
    body('staffId')
      .optional({ nullable: true, checkFalsy: true })
      .isLength({ min: 31 })
      .withMessage('Invalid staff ID')
  ],

  getById: [
    param('id')
      .isLength({ min: 31 })
      .withMessage('Invalid booking charge ID')
  ],

  delete: [
    param('id')
      .isLength({ min: 31 })
      .withMessage('Invalid booking charge ID')
  ],

  restore: [
    param('id')
      .isLength({ min: 31 })
      .withMessage('Invalid booking charge ID')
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
    query('bookingId')
      .optional()
      .isLength({ min: 31 })
      .withMessage('Invalid booking ID'),
    query('includeDeleted')
      .optional()
      .isBoolean()
      .withMessage('includeDeleted must be a boolean')
  ]
};

export default {
  createBatch: validate(bookingChargeValidations.batch),
  createBookingCharge: validate(bookingChargeValidations.create),
  updateBookingCharge: validate(bookingChargeValidations.update),
  getBookingChargeById: validate(bookingChargeValidations.getById),
  deleteBookingCharge: validate(bookingChargeValidations.delete),
  restoreBookingCharge: validate(bookingChargeValidations.restore),
  getAllBookingCharges: validate(bookingChargeValidations.list)
};
