import express from 'express';
import bookingChargeController from './booking-charge.controller.js';
import bookingChargeValidation from './booking-charge.validation.js';
import { authenticate } from '../../middlewares/auth.middleware.js';

const router = express.Router();

router.use(authenticate);

router.post('/', bookingChargeValidation.createBookingCharge, bookingChargeController.createBookingCharge);
router.get('/', bookingChargeValidation.getAllBookingCharges, bookingChargeController.getAllBookingCharges);
router.get('/statistic', bookingChargeController.getStatistics);
router.get('/:id', bookingChargeValidation.getBookingChargeById, bookingChargeController.getBookingChargeById);
router.put('/:id', bookingChargeValidation.updateBookingCharge, bookingChargeController.updateBookingCharge);
router.delete('/:id', bookingChargeValidation.deleteBookingCharge, bookingChargeController.deleteBookingCharge);
router.post('/:id/restore', bookingChargeValidation.restoreBookingCharge, bookingChargeController.restoreBookingCharge);

export default router;

