import { body, param, query } from 'express-validator';
import { validate } from '../../middlewares/validation.middleware.js';

const hotelStaffValidations = {
  create: [
    body('hotelId')
      .isUUID()
      .withMessage('Invalid hotel ID'),
    body('userId')
      .isUUID()
      .withMessage('Invalid user ID'),
    body('position')
      .optional({ nullable: true, checkFalsy: true })
      .isLength({ max: 50 })
      .withMessage('Position must not exceed 50 characters')
      .trim(),
    body('hireDate')
      .optional({ nullable: true })
      .isISO8601()
      .withMessage('Hire date must be a valid date'),
    body('isActive')
      .optional({ nullable: true })
      .isBoolean()
      .withMessage('isActive must be a boolean')
  ],

  update: [
    param('id')
      .isUUID()
      .withMessage('Invalid hotel staff ID'),
    body('position')
      .optional({ nullable: true, checkFalsy: true })
      .isLength({ max: 50 })
      .withMessage('Position must not exceed 50 characters')
      .trim(),
    body('hireDate')
      .optional({ nullable: true })
      .isISO8601()
      .withMessage('Hire date must be a valid date'),
    body('isActive')
      .optional({ nullable: true })
      .isBoolean()
      .withMessage('isActive must be a boolean')
  ],

  getById: [
    param('id')
      .isUUID()
      .withMessage('Invalid hotel staff ID')
  ],

  delete: [
    param('id')
      .isUUID()
      .withMessage('Invalid hotel staff ID')
  ],

  restore: [
    param('id')
      .isUUID()
      .withMessage('Invalid hotel staff ID')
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
    query('userId')
      .optional()
      .isUUID()
      .withMessage('Invalid user ID'),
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
  createHotelStaff: validate(hotelStaffValidations.create),
  updateHotelStaff: validate(hotelStaffValidations.update),
  getHotelStaffById: validate(hotelStaffValidations.getById),
  deleteHotelStaff: validate(hotelStaffValidations.delete),
  restoreHotelStaff: validate(hotelStaffValidations.restore),
  getAllHotelStaffs: validate(hotelStaffValidations.list)
};

