import express from 'express';
import paymentController from './payment.controller.js';
import paymentValidation from './payment.validation.js';
import { adminOnly, authorize, authenticate } from '../../middlewares/auth.middleware.js';

const router = express.Router();

router.use(authenticate);

router.post('/', authorize('admin', 'staff'), paymentValidation.createPayment, paymentController.createPayment);
// Customers and staff read payment history through the scoped booking detail.
router.use(adminOnly);
router.get('/', paymentValidation.getAllPayments, paymentController.getAllPayments);
router.get('/statistic', paymentController.getStatistics);
router.post('/refund/:bookingId', paymentValidation.getPaymentsByBooking, paymentController.refundPayment);
router.get('/booking/:bookingId', paymentValidation.getPaymentsByBooking, paymentController.getPaymentsByBooking);
router.get('/:id', paymentValidation.getPaymentById, paymentController.getPaymentById);
router.put('/:id', paymentValidation.updatePayment, paymentController.updatePayment);
router.delete('/:id', paymentValidation.deletePayment, paymentController.deletePayment);
router.post('/:id/restore', paymentValidation.restorePayment, paymentController.restorePayment);

export default router;

