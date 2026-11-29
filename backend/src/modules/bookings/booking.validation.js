import { body, param, query } from 'express-validator';
import { validate } from '../../middlewares/validation.middleware.js';

const bookingValidations = {
  create: [
    body('checkinDate')
      .isISO8601()
      .withMessage('Check-in date must be a valid date'),
    body('checkoutDate')
      .isISO8601()
      .withMessage('Check-out date must be a valid date')
      .custom((value, { req }) => {
        if (new Date(value) <= new Date(req.body.checkinDate)) {
          throw new Error('Check-out date must be after check-in date');
        }
        return true;
      }),
    body('customerId')
      .isUUID()
      .withMessage('Invalid customer ID'),
    body('roomId')
      .isUUID()
      .withMessage('Invalid room ID'),
    body('status')
      .optional({ nullable: true })
      .isIn(['PENDING', 'CONFIRMED', 'CANCELLED'])
      .withMessage('Status must be PENDING, CONFIRMED, or CANCELLED'),
    body('createdByStaffId')
      .optional({ nullable: true })
      .isUUID()
      .withMessage('Invalid staff ID'),
    body('voucherId')
      .optional({ nullable: true })
      .isUUID()
      .withMessage('Invalid voucher ID'),
    body('unitPrice')
      .not()
      .exists()
      .withMessage('unitPrice has been renamed to pricePerNight'),
    body('roomAmount')
      .not()
      .exists()
      .withMessage('roomAmount has been renamed to roomSubtotal')
  ],

  update: [
    param('id')
      .isUUID()
      .withMessage('Invalid booking ID'),
    body('roomId').optional().isUUID().withMessage('Invalid room ID'),
    body('customerId').optional().isUUID().withMessage('Invalid customer ID'),
    body('checkinDate')
      .optional()
      .isISO8601()
      .withMessage('Check-in date must be a valid date'),
    body('checkoutDate')
      .optional()
      .isISO8601()
      .withMessage('Check-out date must be a valid date'),
    body('status')
      .optional()
      .isIn(['PENDING', 'CONFIRMED', 'CANCELLED', 'CHECKED_IN', 'CHECKED_OUT'])
      .withMessage('Status must be PENDING, CONFIRMED, CANCELLED, CHECKED_IN, or CHECKED_OUT'),
    body('unitPrice')
      .not()
      .exists()
      .withMessage('unitPrice has been renamed to pricePerNight'),
    body('roomAmount')
      .not()
      .exists()
      .withMessage('roomAmount has been renamed to roomSubtotal')
  ],

  getById: [
    param('id')
      .isUUID()
      .withMessage('Invalid booking ID')
  ],

  delete: [
    param('id')
      .isUUID()
      .withMessage('Invalid booking ID')
  ],

  restore: [
    param('id')
      .isUUID()
      .withMessage('Invalid booking ID')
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
    query('status')
      .optional()
      .isIn(['PENDING', 'CONFIRMED', 'CANCELLED'])
      .withMessage('Invalid status'),
    query('customerId')
      .optional()
      .isUUID()
      .withMessage('Invalid customer ID'),
    query('roomId')
      .optional()
      .isUUID()
      .withMessage('Invalid room ID'),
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
  createBooking: validate(bookingValidations.create),
  updateBooking: validate(bookingValidations.update),
  getBookingById: validate(bookingValidations.getById),
  deleteBooking: validate(bookingValidations.delete),
  restoreBooking: validate(bookingValidations.restore),
  getAllBookings: validate(bookingValidations.list)
};

