import express from 'express';
import bookingChargeController from './booking-charge.controller.js';
import bookingChargeValidation from './booking-charge.validation.js';
import { authenticate, authorize, adminOnly } from '../../middlewares/auth.middleware.js';
import { accessError, getHotelAccess } from '../../middlewares/hotel-access.js';
import BookingCharge from './booking-charge.model.js';
import Booking from '../bookings/booking.model.js';
import Room from '../rooms/room.model.js';

const router = express.Router();

router.use(authenticate, authorize('admin', 'staff'));

async function bookingAccess(req, res, next) {
  const { hotelIds } = await getHotelAccess(req.user);
  const charge = req.params.id && await BookingCharge.findByPk(req.params.id, { paranoid: false });
  const bookingId = req.params.id ? charge?.bookingId : req.body?.bookingId;
  const booking = bookingId && await Booking.findByPk(bookingId, {
    include: [{ model: Room, as: 'room', required: true }]
  });
  if (!booking || (hotelIds && !hotelIds.includes(booking.room.hotelId))) {
    throw accessError(404, 'BOOKING_NOT_FOUND', 'Booking not found');
  }
  if (req.method !== 'GET' && ['CANCELLED', 'CHECKED_OUT'].includes(booking.status)) {
    throw accessError(400, 'BOOKING_CLOSED', 'Đơn đã đóng');
  }
  if (req.body) req.body.staffId = req.user.id;
  next();
}

router.post('/', bookingChargeValidation.createBookingCharge, bookingAccess, bookingChargeController.createBookingCharge);
router.post('/batch', bookingChargeValidation.createBatch, bookingAccess, bookingChargeController.createBatch);
router.get('/', adminOnly, bookingChargeValidation.getAllBookingCharges, bookingChargeController.getAllBookingCharges);
router.get('/statistic', adminOnly, bookingChargeController.getStatistics);
router.get('/:id', bookingChargeValidation.getBookingChargeById, bookingAccess, bookingChargeController.getBookingChargeById);
router.put('/:id', bookingChargeValidation.updateBookingCharge, bookingAccess, bookingChargeController.updateBookingCharge);
router.delete('/:id', bookingChargeValidation.deleteBookingCharge, bookingAccess, bookingChargeController.deleteBookingCharge);
router.post('/:id/restore', bookingChargeValidation.restoreBookingCharge, bookingAccess, bookingChargeController.restoreBookingCharge);

export default router;

