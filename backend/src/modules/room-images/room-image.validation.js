import { body, param, query } from 'express-validator';
import { validate } from '../../middlewares/validation.middleware.js';

const roomImageValidations = {
  create: [
    body('roomId')
      .isUUID()
      .withMessage('Invalid room ID'),
    body('imageURL')
      .isString()
      .trim()
      .isLength({ min: 1, max: 255 })
      .withMessage('Image URL must be between 1 and 255 characters'),
    body('displayOrder')
      .optional({ nullable: true })
      .isInt({ min: 0 })
      .withMessage('Display order must be a non-negative integer'),
    body('isMain')
      .optional({ nullable: true })
      .isBoolean()
      .withMessage('isMain must be a boolean')
  ],

  update: [
    param('id')
      .notEmpty()
      .withMessage('Room image ID is required'),
    body('roomId')
      .optional({ nullable: true })
      .notEmpty()
      .withMessage('Room ID is required'),
    body('displayOrder')
      .optional({ nullable: true })
      .isInt({ min: 0 })
      .withMessage('Display order must be a non-negative integer'),
    body('isMain')
      .optional({ nullable: true })
      .isBoolean()
      .withMessage('isMain must be a boolean')
  ],

  getById: [
    param('id')
      .isUUID()
      .withMessage('Invalid room image ID')
  ],

  delete: [
    param('id')
      .isUUID()
      .withMessage('Invalid room image ID')
  ],

  restore: [
    param('id')
      .isUUID()
      .withMessage('Invalid room image ID')
  ],

  setMainImage: [
    param('id')
      .isUUID()
      .withMessage('Invalid room image ID')
  ],

  updateDisplayOrder: [
    param('id')
      .isUUID()
      .withMessage('Invalid room image ID'),
    body('displayOrder')
      .isInt({ min: 0 })
      .withMessage('Display order must be a non-negative integer')
  ],

  getByRoomId: [
    param('roomId')
      .isUUID()
      .withMessage('Invalid room ID')
  ],

  getMainByRoomId: [
    param('roomId')
      .isUUID()
      .withMessage('Invalid room ID')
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
    query('roomId')
      .optional()
      .isUUID()
      .withMessage('Invalid room ID'),
    query('isMain')
      .optional()
      .isBoolean()
      .withMessage('isMain must be a boolean'),
    query('includeDeleted')
      .optional()
      .isBoolean()
      .withMessage('includeDeleted must be a boolean')
  ]
};

export default {
  createRoomImage: validate(roomImageValidations.create),
  updateRoomImage: validate(roomImageValidations.update),
  getRoomImageById: validate(roomImageValidations.getById),
  deleteRoomImage: validate(roomImageValidations.delete),
  restoreRoomImage: validate(roomImageValidations.restore),
  setMainImage: validate(roomImageValidations.setMainImage),
  updateDisplayOrder: validate(roomImageValidations.updateDisplayOrder),
  getImagesByRoomId: validate(roomImageValidations.getByRoomId),
  getMainImageByRoomId: validate(roomImageValidations.getMainByRoomId),
  getAllRoomImages: validate(roomImageValidations.list)
};
