import { body, param, query } from 'express-validator';
import { validate } from '../../middlewares/validation.middleware.js';

const hotelItemValidations = {
  create: [
    body('hotelId')
      .isUUID()
      .withMessage('Invalid hotel ID'),
    body('supplyItemId')
      .isUUID()
      .withMessage('Invalid supply item ID'),
    body('sellPrice')
      .isFloat({ min: 0 })
      .withMessage('Sell price must be a positive number'),
    body('costPrice')
      .optional({ nullable: true })
      .isFloat({ min: 0 })
      .withMessage('Cost price must be a positive number'),
    body('isActive')
      .optional({ nullable: true })
      .isBoolean()
      .withMessage('isActive must be a boolean')
  ],

  update: [
    param('id')
      .isUUID()
      .withMessage('Invalid hotel item ID'),
    body('sellPrice')
      .optional({ nullable: true })
      .isFloat({ min: 0 })
      .withMessage('Sell price must be a positive number'),
    body('isActive')
      .optional({ nullable: true })
      .isBoolean()
      .withMessage('isActive must be a boolean'),
    body('supplyItemId')
      .optional({ nullable: true })
      .isUUID()
      .withMessage('Invalid supply item ID')
  ],

  getById: [
    param('id')
      .isUUID()
      .withMessage('Invalid hotel item ID')
  ],

  delete: [
    param('id')
      .isUUID()
      .withMessage('Invalid hotel item ID')
  ],

  restore: [
    param('id')
      .isUUID()
      .withMessage('Invalid hotel item ID')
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
    query('itemType')
      .optional()
      .isIn(['PRODUCT', 'SERVICE', 'FEE'])
      .withMessage('Invalid item type'),
    query('isActive')
      .optional()
      .isBoolean()
      .withMessage('isActive must be a boolean'),
    query('includeDeleted')
      .optional()
      .isBoolean()
      .withMessage('includeDeleted must be a boolean'),
    query('search')
      .optional()
      .isString()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Search must be at most 200 characters')
  ]
};

export default {
  createHotelItem: validate(hotelItemValidations.create),
  updateHotelItem: validate(hotelItemValidations.update),
  getHotelItemById: validate(hotelItemValidations.getById),
  deleteHotelItem: validate(hotelItemValidations.delete),
  restoreHotelItem: validate(hotelItemValidations.restore),
  getAllHotelItems: validate(hotelItemValidations.list)
};

