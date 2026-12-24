import bookingChargeService from './booking-charge.service.js';

class BookingChargeController {
  async getAllBookingCharges(req, res, next) {
    try {
      const filters = req.query;
      const result = await bookingChargeService.getAllBookingCharges(filters);

      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('Get all booking charges error:', error);
      next(error);
    }
  }

  async getBookingChargeById(req, res, next) {
    try {
      const { id } = req.params;
      const charge = await bookingChargeService.getBookingChargeById(id);

      if (!charge) {
        return res.status(404).json({
          success: false,
          message: 'Booking charge not found',
          code: 'BOOKING_CHARGE_NOT_FOUND'
        });
      }

      res.status(200).json({
        success: true,
        data: charge
      });
    } catch (error) {
      console.error('Get booking charge by ID error:', error);
      next(error);
    }
  }

  async createBatch(req, res, next) {
    try {
      const { bookingId, items } = req.body;
      const result = await bookingChargeService.createBatch(bookingId, items, req.user.id);
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async createBookingCharge(req, res, next) {
    try {
      const result = await bookingChargeService.createBookingCharge(req.body);

      res.status(201).json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('Create booking charge error:', error);
      next(error);
    }
  }

  async updateBookingCharge(req, res, next) {
    try {
      const { id } = req.params;
      const result = await bookingChargeService.updateBookingCharge(id, req.body);

      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('Update booking charge error:', error);
      next(error);
    }
  }

  async deleteBookingCharge(req, res, next) {
    try {
      const { id } = req.params;
      const result = await bookingChargeService.deleteBookingCharge(id);

      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('Delete booking charge error:', error);
      next(error);
    }
  }

  async restoreBookingCharge(req, res, next) {
    try {
      const { id } = req.params;
      const charge = await bookingChargeService.restoreBookingCharge(id);

      res.status(200).json({
        success: true,
        data: charge
      });
    } catch (error) {
      console.error('Restore booking charge error:', error);
      next(error);
    }
  }

  async getStatistics(req, res, next) {
    try {
      const result = await bookingChargeService.getStatistics();
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('Get booking charge statistics error:', error);
      next(error);
    }
  }
}

export default new BookingChargeController();
