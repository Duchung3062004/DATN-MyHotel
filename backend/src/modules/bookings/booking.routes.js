import express from 'express';
import bookingController from './booking.controller.js';
import bookingValidation from './booking.validation.js';
import { authenticate } from '../../middlewares/auth.middleware.js';

const router = express.Router();

router.use(authenticate);

router.post('/', bookingValidation.createBooking, bookingController.createBooking);
router.get('/', bookingValidation.getAllBookings, bookingController.getAllBookings);
router.get('/statistic', bookingController.getStatistics);
router.get('/:id', bookingValidation.getBookingById, bookingController.getBookingById);
router.put('/:id', bookingValidation.updateBooking, bookingController.updateBooking);
router.delete('/:id', bookingValidation.deleteBooking, bookingController.deleteBooking);
router.post('/:id/restore', bookingValidation.restoreBooking, bookingController.restoreBooking);

export default router;

