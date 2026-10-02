import { body, param, query } from 'express-validator';
import { validate } from '../../middlewares/validation.middleware.js';

const reviewValidations = {
  create: [
    body('userId')
      .isUUID()
      .withMessage('Invalid user ID'),
    body('bookingId')
      .isUUID()
      .withMessage('Invalid booking ID'),
    body('rating')
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be between 1 and 5'),
    body('comment')
      .optional({ nullable: true, checkFalsy: true })
      .isString()
      .trim()
  ],

  update: [
    param('id')
      .isUUID()
      .withMessage('Invalid review ID'),
    body('rating')
      .optional({ nullable: true })
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be between 1 and 5'),
    body('comment')
      .optional({ nullable: true, checkFalsy: true })
      .isString()
      .trim()
  ],

  getById: [
    param('id')
      .isUUID()
      .withMessage('Invalid review ID')
  ],

  delete: [
    param('id')
      .isUUID()
      .withMessage('Invalid review ID')
  ],

  restore: [
    param('id')
      .isUUID()
      .withMessage('Invalid review ID')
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
    query('userId')
      .optional()
      .isUUID()
      .withMessage('Invalid user ID'),
    query('bookingId')
      .optional()
      .isUUID()
      .withMessage('Invalid booking ID'),
    query('rating')
      .optional()
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be between 1 and 5'),
    query('includeDeleted')
      .optional()
      .isBoolean()
      .withMessage('includeDeleted must be a boolean')
  ]
};

export default {
  createReview: validate(reviewValidations.create),
  updateReview: validate(reviewValidations.update),
  getReviewById: validate(reviewValidations.getById),
  deleteReview: validate(reviewValidations.delete),
  restoreReview: validate(reviewValidations.restore),
  getAllReviews: validate(reviewValidations.list)
};

