import dashboardService from './dashboard.service.js';

class DashboardController {
  async getOverview(req, res, next) {
    try {
      const data = await dashboardService.getOverview();
      res.status(200).json({
        success: true,
        message: 'Dashboard overview retrieved successfully',
        data
      });
    } catch (error) {
      console.error('Dashboard overview error:', error);
      next(error);
    }
  }

  async getRevenueChart(req, res, next) {
    try {
      const period = req.query.period || 'month';
      const data = await dashboardService.getRevenueChart(period);
      res.status(200).json({
        success: true,
        message: 'Revenue chart data retrieved successfully',
        data
      });
    } catch (error) {
      console.error('Dashboard revenue chart error:', error);
      next(error);
    }
  }

  async getBookingStatusChart(req, res, next) {
    try {
      const data = await dashboardService.getBookingStatusChart();
      res.status(200).json({
        success: true,
        message: 'Booking status chart data retrieved successfully',
        data
      });
    } catch (error) {
      console.error('Dashboard booking status chart error:', error);
      next(error);
    }
  }

  async getTopRooms(req, res, next) {
    try {
      const limit = req.query.limit;
      const period = req.query.period || 'month';
      const data = await dashboardService.getTopRooms(limit, period);
      res.status(200).json({
        success: true,
        message: 'Top room types retrieved successfully',
        data
      });
    } catch (error) {
      console.error('Dashboard top rooms error:', error);
      next(error);
    }
  }

  async getRecentBookings(req, res, next) {
    try {
      const data = await dashboardService.getRecentBookings(req.query.limit);
      res.status(200).json({
        success: true,
        message: 'Recent bookings retrieved successfully',
        data
      });
    } catch (error) {
      console.error('Dashboard recent bookings error:', error);
      next(error);
    }
  }

  async getRecentReviews(req, res, next) {
    try {
      const data = await dashboardService.getRecentReviews(req.query.limit);
      res.status(200).json({
        success: true,
        message: 'Recent reviews retrieved successfully',
        data
      });
    } catch (error) {
      console.error('Dashboard recent reviews error:', error);
      next(error);
    }
  }

  async getExpenseSummary(req, res, next) {
    try {
      const period = req.query.period || 'month';
      const data = await dashboardService.getExpenseSummary(period);
      res.status(200).json({
        success: true,
        message: 'Expense summary retrieved successfully',
        data
      });
    } catch (error) {
      console.error('Dashboard expense summary error:', error);
      next(error);
    }
  }

  async getLowInventory(req, res, next) {
    try {
      const data = await dashboardService.getLowInventory();
      res.status(200).json({
        success: true,
        message: 'Low inventory items retrieved successfully',
        data
      });
    } catch (error) {
      console.error('Dashboard low inventory error:', error);
      next(error);
    }
  }
}

export default new DashboardController();
