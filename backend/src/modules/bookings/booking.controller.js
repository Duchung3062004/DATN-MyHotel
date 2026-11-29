import bookingService from './booking.service.js';
import { accessError } from '../../middlewares/hotel-access.js';

const bookingFields = [
  'roomId', 'customerId', 'checkinDate', 'checkoutDate', 'status', 'voucherId', 'createdByStaffId',
  'extraAmount', 'pricePerNight', 'discountAmount', 'roomSubtotal', 'totalPrice', 'paymentStatus', 'note'
];

function bookingFieldsFrom(data) {
  return Object.fromEntries(bookingFields.filter(field => Object.hasOwn(data, field)).map(field => [field, data[field]]));
}

class BookingController {
  async getAllBookings(req, res, next) {
    try {
      const filters = req.query;
      const result = await bookingService.getAllBookings(filters, req.hotelAccess);

      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  async getBookingById(req, res, next) {
    try {
      const { id } = req.params;
      const booking = await bookingService.getBookingById(id, false, req.hotelAccess);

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
      next(error);
    }
  }

  async createBooking(req, res, next) {
    try {
      const booking = await bookingService.createBooking(bookingFieldsFrom(req.body), req.hotelAccess);

      res.status(201).json({
        success: true,
        data: booking
      });
    } catch (error) {
      next(error);
    }
  }

  async updateBooking(req, res, next) {
    try {
      const { id } = req.params;
      const changes = bookingFieldsFrom(req.body);
      if (req.hotelAccess.customerId &&
          (changes.status !== 'CANCELLED' || Object.keys(changes).length !== 1)) {
        throw accessError(403, 'INSUFFICIENT_PERMISSIONS', 'Customers may only cancel their own bookings');
      }
      const booking = await bookingService.updateBooking(id, changes, req.hotelAccess);

      res.status(200).json({
        success: true,
        data: booking
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteBooking(req, res, next) {
    try {
      const { id } = req.params;
      await bookingService.deleteBooking(id, req.hotelAccess);

      res.status(200).json({
        success: true,
        data: true
      });
    } catch (error) {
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
      next(error);
    }
  }

  async restoreBooking(req, res, next) {
    try {
      const { id } = req.params;
      const booking = await bookingService.restoreBooking(id, req.hotelAccess);

      res.status(200).json({
        success: true,
        data: booking
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new BookingController();
