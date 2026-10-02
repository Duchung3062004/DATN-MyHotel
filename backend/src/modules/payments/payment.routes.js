import express from 'express';
import paymentController from './payment.controller.js';
import paymentValidation from './payment.validation.js';
import { adminOnly, adminOrModerator, authenticate } from '../../middlewares/auth.middleware.js';

const router = express.Router();

router.use(authenticate);

router.post('/', paymentValidation.createPayment, paymentController.createPayment);
router.get('/', paymentValidation.getAllPayments, paymentController.getAllPayments);
router.get('/statistic', paymentController.getStatistics);
router.post('/refund/:bookingId', adminOrModerator, paymentValidation.getPaymentsByBooking, paymentController.refundPayment);
router.get('/booking/:bookingId', adminOnly, paymentValidation.getPaymentsByBooking, paymentController.getPaymentsByBooking);
router.get('/:id', paymentValidation.getPaymentById, paymentController.getPaymentById);
router.put('/:id', paymentValidation.updatePayment, paymentController.updatePayment);
router.delete('/:id', paymentValidation.deletePayment, paymentController.deletePayment);
router.post('/:id/restore', paymentValidation.restorePayment, paymentController.restorePayment);

export default router;

