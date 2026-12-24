import { body, param, query } from 'express-validator';
import { validate } from '../../middlewares/validation.middleware.js';

const roomValidations = {
  create: [
    body('number').isLength({ min: 1, max: 10 }).withMessage('Number must be between 1 and 10 characters').trim(),
    body('floor').optional({ nullable: true }).isInt(),
    body('bedSingle').optional({ nullable: true }).isInt({ min: 0 }),
    body('bedDouble').optional({ nullable: true }).isInt({ min: 0 }),
    body('hasBalcony').optional({ nullable: true }).isBoolean(),
    body('capacity').isInt({ min: 1 }).withMessage('Capacity must be at least 1'),
    body('status').optional({ nullable: true }).isIn(['AVAILABLE', 'LOCK']),
    body('hotelId').isUUID().withMessage('Invalid hotel ID'),
    body('typeId').isUUID().withMessage('Invalid room type ID'),
    body('images')
      .optional()
      .isArray()
      .withMessage('images must be an array')
      .custom((arr) => {
        if (!Array.isArray(arr)) return true;
        for (let i = 0; i < arr.length; i++) {
          const item = arr[i];
          if (!item || typeof item.imageURL !== 'string' || !item.imageURL.trim()) {
            throw new Error(`images[${i}].imageURL is required`);
          }
          if (item.imageURL.length > 255) {
            throw new Error(`images[${i}].imageURL must not exceed 255 characters`);
          }
          if (item.displayOrder !== undefined && item.displayOrder !== null) {
            const n = Number(item.displayOrder);
            if (!Number.isInteger(n) || n < 0) {
              throw new Error(`images[${i}].displayOrder must be a non-negative integer`);
            }
          }
          if (item.isMain !== undefined && item.isMain !== null && typeof item.isMain !== 'boolean') {
            throw new Error(`images[${i}].isMain must be a boolean`);
          }
        }
        return true;
      })
  ],
  update: [
    param('id').isUUID().withMessage('Invalid room ID'),
    body('status').optional({ nullable: true }).isIn(['AVAILABLE', 'LOCK'])
  ],
  getById: [param('id').isUUID().withMessage('Invalid room ID')],
  delete: [param('id').isUUID().withMessage('Invalid room ID')],
  restore: [param('id').isUUID().withMessage('Invalid room ID')],
  list: [
    query('capacity').optional().isInt({ min: 1 }),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('hotelId').optional().isUUID(),
    query('typeId').optional().isUUID(),
    query('status').optional().isIn(['AVAILABLE', 'LOCK']),
    query('checkinDate')
      .optional()
      .isISO8601()
      .withMessage('checkinDate must be a valid ISO8601 date')
      .custom((value, { req }) => {
        const { checkoutDate } = req.query;
        if (value && !checkoutDate) {
          throw new Error('checkinDate and checkoutDate must be provided together');
        }
        return true;
      }),
    query('checkoutDate')
      .optional()
      .isISO8601()
      .withMessage('checkoutDate must be a valid ISO8601 date')
      .custom((value, { req }) => {
        const { checkinDate } = req.query;
        if (value && !checkinDate) {
          throw new Error('checkinDate and checkoutDate must be provided together');
        }
        if (checkinDate && new Date(value) <= new Date(checkinDate)) {
          throw new Error('checkoutDate must be after checkinDate');
        }
        return true;
      }),
    query('includeDeleted').optional().isBoolean()
  ],
  listWithBookings: [
    query('floor').optional().isInt(),
    query('status').optional().isIn(['AVAILABLE', 'LOCK']),
    query('search').optional().isString(),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('hotelId').optional().isUUID().withMessage('Invalid hotel ID'),
    query('capacity').optional().isInt({ min: 1 }).withMessage('capacity must be at least 1'),
    query('bedSingle').optional().isInt({ min: 0 }).withMessage('bedSingle must be a non-negative integer'),
    query('bedDouble').optional().isInt({ min: 0 }).withMessage('bedDouble must be a non-negative integer')
  ]
};

export default {
  createRoom: validate(roomValidations.create),
  updateRoom: validate(roomValidations.update),
  getRoomById: validate(roomValidations.getById),
  deleteRoom: validate(roomValidations.delete),
  restoreRoom: validate(roomValidations.restore),
  getAllRooms: validate(roomValidations.list),
  getRoomsWithBookings: validate(roomValidations.listWithBookings)
};

