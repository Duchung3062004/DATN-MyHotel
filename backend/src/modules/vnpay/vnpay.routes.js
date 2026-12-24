import express from 'express';
import vnpayController from './vnpay.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';

const router = express.Router();

router.post('/create-payment-url', authenticate, vnpayController.createPaymentUrl);
router.get('/vnpay-return', vnpayController.handleVNPayReturn);
router.post('/vnpay-ipn', vnpayController.handleVNPayIpn);
router.get('/vnpay-ipn', vnpayController.handleVNPayIpn);
router.get('/status/:bookingId', authenticate, vnpayController.getPaymentStatus);

export default router;
