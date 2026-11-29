import express from 'express';
import dashboardController from './dashboard.controller.js';
import dashboardService from './dashboard.service.js';
import dashboardValidation from './dashboard.validation.js';
import { authenticate, authorize } from '../../middlewares/auth.middleware.js';
import { accessError, getHotelAccess } from '../../middlewares/hotel-access.js';

const router = express.Router();

const dashboardUser = authorize('Admin', 'admin', 'Staff', 'staff');

router.use(authenticate, dashboardUser, async (req, res, next) => {
  const { hotelIds } = await getHotelAccess(req.user);
  if (hotelIds && hotelIds.length === 0) {
    throw accessError(403, 'INSUFFICIENT_PERMISSIONS', 'No active hotel assignment');
  }
  req.dashboardService = hotelIds ? dashboardService.forHotels(hotelIds) : dashboardService;
  next();
});

router.get('/overview', dashboardController.getOverview);
router.get('/revenue-chart', dashboardValidation.revenueChart, dashboardController.getRevenueChart);
router.get('/booking-status-chart', dashboardController.getBookingStatusChart);
router.get('/top-rooms', dashboardValidation.topRooms, dashboardController.getTopRooms);
router.get('/recent-bookings', dashboardValidation.recentBookings, dashboardController.getRecentBookings);
router.get('/recent-reviews', dashboardValidation.recentReviews, dashboardController.getRecentReviews);
router.get('/expense-summary', dashboardValidation.expenseSummary, dashboardController.getExpenseSummary);
router.get('/low-inventory', dashboardController.getLowInventory);

export default router;
