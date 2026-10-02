import { body, param, query } from 'express-validator';
import { validate } from '../../middlewares/validation.middleware.js';

const hotelValidations = {
  create: [
    body('name')
      .isLength({ min: 1, max: 255 })
      .withMessage('Name must be between 1 and 255 characters')
      .trim(),
    body('bannerURL')
      .optional({ nullable: true, checkFalsy: true })
      .isURL()
      .withMessage('Banner URL must be a valid URL'),
    body('address')
      .optional({ nullable: true, checkFalsy: true })
      .isLength({ max: 255 })
      .withMessage('Address must not exceed 255 characters'),
    body('phone')
      .optional({ nullable: true, checkFalsy: true })
      .isLength({ max: 20 })
      .withMessage('Phone must not exceed 20 characters'),
    body('email')
      .optional({ nullable: true, checkFalsy: true })
      .isEmail()
      .withMessage('Email must be a valid email address'),
    body('hasParking')
      .optional({ nullable: true })
      .isBoolean()
      .withMessage('hasParking must be a boolean')
  ],

  update: [
    param('id')
      .isUUID()
      .withMessage('Invalid hotel ID'),
    body('name')
      .optional({ nullable: true })
      .isLength({ min: 1, max: 255 })
      .withMessage('Name must be between 1 and 255 characters')
      .trim(),
    body('bannerURL')
      .optional({ nullable: true, checkFalsy: true })
      .isURL()
      .withMessage('Banner URL must be a valid URL'),
    body('address')
      .optional({ nullable: true, checkFalsy: true })
      .isLength({ max: 255 })
      .withMessage('Address must not exceed 255 characters'),
    body('phone')
      .optional({ nullable: true, checkFalsy: true })
      .isLength({ max: 20 })
      .withMessage('Phone must not exceed 20 characters'),
    body('email')
      .optional({ nullable: true, checkFalsy: true })
      .isEmail()
      .withMessage('Email must be a valid email address'),
    body('hasParking')
      .optional({ nullable: true })
      .isBoolean()
      .withMessage('hasParking must be a boolean')
  ],

  getById: [
    param('id')
      .isUUID()
      .withMessage('Invalid hotel ID')
  ],

  delete: [
    param('id')
      .isUUID()
      .withMessage('Invalid hotel ID')
  ],

  restore: [
    param('id')
      .isUUID()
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
    query('includeDeleted')
      .optional()
      .isBoolean()
      .withMessage('includeDeleted must be a boolean')
  ]
};

export default {
  createHotel: validate(hotelValidations.create),
  updateHotel: validate(hotelValidations.update),
  getHotelById: validate(hotelValidations.getById),
  deleteHotel: validate(hotelValidations.delete),
  restoreHotel: validate(hotelValidations.restore),
  getAllHotels: validate(hotelValidations.list)
};

