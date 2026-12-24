import { body, param, query } from 'express-validator';
import { validate } from '../../middlewares/validation.middleware.js';

const paymentValidations = {
  create: [
    body('bookingId')
      .isUUID()
      .withMessage('Invalid booking ID'),
    body('amount')
      .isInt({ min: 1, max: 99999999 })
      .withMessage('Amount must be greater than 0'),
    body('method')
      .isIn(['CASH', 'BANK_TRANSFER'])
      .withMessage('Use the payment URL endpoint for VNPay'),
    body('type').optional().isIn(['CHARGE', 'REFUND']),
    body('gatewayTransactionId')
      .optional({ nullable: true, checkFalsy: true })
      .isLength({ max: 100 })
      .withMessage('Gateway transaction ID must not exceed 100 characters'),
    body('transactionRef')
      .optional({ nullable: true, checkFalsy: true })
      .isLength({ max: 100 })
      .withMessage('Transaction reference must not exceed 100 characters'),
    body('paidAt')
      .optional({ nullable: true })
      .isISO8601()
      .withMessage('paidAt must be a valid date'),
    body('status')
      .not()
      .exists()
      .withMessage('status is server controlled'),
  ],

  update: [
    param('id')
      .isUUID()
      .withMessage('Invalid payment ID'),
    body('amount')
      .optional()
      .isInt({ min: 1, max: 99999999 })
      .withMessage('Amount must be greater than 0'),
    body('method')
      .optional({ nullable: true })
      .isIn(['CASH', 'BANK_TRANSFER', 'VNPAY'])
      .withMessage('Method must be CASH, BANK_TRANSFER or VNPAY'),
    body('gatewayTransactionId')
      .optional({ nullable: true, checkFalsy: true })
      .isLength({ max: 100 })
      .withMessage('Gateway transaction ID must not exceed 100 characters'),
    body('transactionRef')
      .optional({ nullable: true, checkFalsy: true })
      .isLength({ max: 100 })
      .withMessage('Transaction reference must not exceed 100 characters'),
    body('paidAt')
      .optional({ nullable: true })
      .isISO8601()
      .withMessage('paidAt must be a valid date'),
    body('type')
      .optional({ nullable: true })
      .isIn(['CHARGE', 'REFUND'])
      .withMessage('type must be CHARGE or REFUND'),
    body('status')
      .optional({ nullable: true })
      .isIn(['PENDING', 'SUCCESS', 'FAILED', 'REFUNDED'])
      .withMessage('status must be PENDING, SUCCESS, FAILED or REFUNDED')
  ],

  getById: [
    param('id')
      .isUUID()
      .withMessage('Invalid payment ID')
  ],

  delete: [
    param('id')
      .isUUID()
      .withMessage('Invalid payment ID')
  ],

  restore: [
    param('id')
      .isUUID()
      .withMessage('Invalid payment ID')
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
      .isUUID()
      .withMessage('Invalid booking ID'),
    query('method')
      .optional()
      .isIn(['CASH', 'BANK_TRANSFER', 'VNPAY'])
      .withMessage('Invalid method'),
    query('includeDeleted')
      .optional()
      .isBoolean()
      .withMessage('includeDeleted must be a boolean')
  ],
  byBooking: [
    param('bookingId')
      .isUUID()
      .withMessage('Invalid booking ID')
  ]
};

export default {
  createPayment: validate(paymentValidations.create),
  updatePayment: validate(paymentValidations.update),
  getPaymentById: validate(paymentValidations.getById),
  deletePayment: validate(paymentValidations.delete),
  restorePayment: validate(paymentValidations.restore),
  getAllPayments: validate(paymentValidations.list),
  getPaymentsByBooking: validate(paymentValidations.byBooking)
};

