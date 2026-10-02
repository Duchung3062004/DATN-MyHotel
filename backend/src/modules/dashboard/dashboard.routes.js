import express from 'express';
import dashboardController from './dashboard.controller.js';
import dashboardValidation from './dashboard.validation.js';
import { authenticate, authorize } from '../../middlewares/auth.middleware.js';

const router = express.Router();

const adminDashboard = authorize('admin', 'Admin');

router.use(authenticate);
// router.use(adminDashboard);

router.get('/overview', dashboardController.getOverview);
router.get('/revenue-chart', dashboardValidation.revenueChart, dashboardController.getRevenueChart);
router.get('/booking-status-chart', dashboardController.getBookingStatusChart);
router.get('/top-rooms', dashboardValidation.topRooms, dashboardController.getTopRooms);
router.get('/recent-bookings', dashboardValidation.recentBookings, dashboardController.getRecentBookings);
router.get('/recent-reviews', dashboardValidation.recentReviews, dashboardController.getRecentReviews);
router.get('/expense-summary', dashboardValidation.expenseSummary, dashboardController.getExpenseSummary);
router.get('/low-inventory', dashboardController.getLowInventory);

export default router;
