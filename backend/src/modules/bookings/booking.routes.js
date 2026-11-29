import express from 'express';
import bookingController from './booking.controller.js';
import bookingValidation from './booking.validation.js';
import { authenticate, authorize } from '../../middlewares/auth.middleware.js';
import { getHotelAccess } from '../../middlewares/hotel-access.js';

const router = express.Router();

router.use(authenticate, async (req, res, next) => {
  req.hotelAccess = await getHotelAccess(req.user);
  next();
});

const adminOnly = authorize('Admin', 'admin');
const bookingStaff = authorize('Staff', 'staff', 'Admin', 'admin');

router.post('/', bookingValidation.createBooking, bookingController.createBooking);
router.get('/', bookingValidation.getAllBookings, bookingController.getAllBookings);
router.get('/statistic', adminOnly, bookingController.getStatistics);
router.get('/:id', bookingValidation.getBookingById, bookingController.getBookingById);
router.put('/:id', bookingValidation.updateBooking, bookingController.updateBooking);
router.delete('/:id', bookingStaff, bookingValidation.deleteBooking, bookingController.deleteBooking);
router.post('/:id/restore', bookingStaff, bookingValidation.restoreBooking, bookingController.restoreBooking);

export default router;

