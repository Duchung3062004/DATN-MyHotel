import { body, param, query } from 'express-validator';
import { validate } from '../../middlewares/validation.middleware.js';

const roomTypeValidations = {
  create: [
    body('name').isLength({ min: 1, max: 50 }).withMessage('Name must be between 1 and 50 characters').trim(),
    body('description').optional({ nullable: true, checkFalsy: true }).isString(),
    body('pricePerNight').isFloat({ min: 0 }).withMessage('Price per night must be a positive number'),
    body('hotelId').isUUID().withMessage('Invalid hotel ID')
  ],
  update: [
    param('id').isUUID().withMessage('Invalid room type ID'),
    body('name').optional({ nullable: true }).isLength({ min: 1, max: 50 }).trim(),
    body('pricePerNight').optional({ nullable: true }).isFloat({ min: 0 })
  ],
  getById: [param('id').isUUID().withMessage('Invalid room type ID')],
  delete: [param('id').isUUID().withMessage('Invalid room type ID')],
  restore: [param('id').isUUID().withMessage('Invalid room type ID')],
  list: [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('hotelId').optional().isUUID(),
    query('includeDeleted').optional().isBoolean()
  ]
};

export default {
  createRoomType: validate(roomTypeValidations.create),
  updateRoomType: validate(roomTypeValidations.update),
  getRoomTypeById: validate(roomTypeValidations.getById),
  deleteRoomType: validate(roomTypeValidations.delete),
  restoreRoomType: validate(roomTypeValidations.restore),
  getAllRoomTypes: validate(roomTypeValidations.list)
};

