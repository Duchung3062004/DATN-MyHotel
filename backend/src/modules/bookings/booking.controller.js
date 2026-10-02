import bookingService from './booking.service.js';

class BookingController {
  async getAllBookings(req, res, next) {
    try {
      const filters = req.query;
      const result = await bookingService.getAllBookings(filters);

      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('Get all bookings error:', error);
      next(error);
    }
  }

  async getBookingById(req, res, next) {
    try {
      const { id } = req.params;
      const booking = await bookingService.getBookingById(id);

      if (!booking) {
        return res.status(404).json({
          success: false,
          message: 'Booking not found',
          code: 'BOOKING_NOT_FOUND'
        });
      }

      res.status(200).json({
        success: true,
        data: booking
      });
    } catch (error) {
      console.error('Get booking by ID error:', error);
      next(error);
    }
  }

  async createBooking(req, res, next) {
    try {
      const booking = await bookingService.createBooking(req.body);

      res.status(201).json({
        success: true,
        data: booking
      });
    } catch (error) {
      console.error('Create booking error:', error);
      next(error);
    }
  }

  async updateBooking(req, res, next) {
    try {
      const { id } = req.params;
      const booking = await bookingService.updateBooking(id, req.body);

      res.status(200).json({
        success: true,
        data: booking
      });
    } catch (error) {
      console.error('Update booking error:', error);
      next(error);
    }
  }

  async deleteBooking(req, res, next) {
    try {
      const { id } = req.params;
      await bookingService.deleteBooking(id);

      res.status(200).json({
        success: true,
        data: true
      });
    } catch (error) {
      console.error('Delete booking error:', error);
      next(error);
    }
  }

  async getStatistics(req, res, next) {
    try {
      const result = await bookingService.getStatistics();

      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('Get booking statistics error:', error);
      next(error);
    }
  }

  async restoreBooking(req, res, next) {
    try {
      const { id } = req.params;
      const booking = await bookingService.restoreBooking(id);

      res.status(200).json({
        success: true,
        data: booking
      });
    } catch (error) {
      console.error('Restore booking error:', error);
      next(error);
    }
  }
}

export default new BookingController();
