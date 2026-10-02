import { query } from 'express-validator';
import { validate } from '../../middlewares/validation.middleware.js';

const dashboardValidations = {
  revenueChart: [
    query('period')
      .optional({ nullable: true })
      .isIn(['week', 'month', 'year'])
      .withMessage('period must be week, month, or year')
  ],

  topRooms: [
    query('limit')
      .optional({ nullable: true })
      .isInt({ min: 1, max: 100 })
      .withMessage('limit must be between 1 and 100'),
    query('period')
      .optional({ nullable: true })
      .isIn(['month', 'year'])
      .withMessage('period must be month or year')
  ],

  recentBookings: [
    query('limit')
      .optional({ nullable: true })
      .isInt({ min: 1, max: 100 })
      .withMessage('limit must be between 1 and 100')
  ],

  recentReviews: [
    query('limit')
      .optional({ nullable: true })
      .isInt({ min: 1, max: 100 })
      .withMessage('limit must be between 1 and 100')
  ],

  expenseSummary: [
    query('period')
      .optional({ nullable: true })
      .isIn(['month', 'year'])
      .withMessage('period must be month or year')
  ]
};

export default {
  revenueChart: validate(dashboardValidations.revenueChart),
  topRooms: validate(dashboardValidations.topRooms),
  recentBookings: validate(dashboardValidations.recentBookings),
  recentReviews: validate(dashboardValidations.recentReviews),
  expenseSummary: validate(dashboardValidations.expenseSummary)
};
