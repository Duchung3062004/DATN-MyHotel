import express from 'express';
import voucherController from './voucher.controller.js';
import voucherValidation from './voucher.validation.js';
import { authenticate, adminOnly } from '../../middlewares/auth.middleware.js';

const router = express.Router();

router.use(authenticate);

router.get('/', voucherValidation.getAllVouchers, voucherController.getAllVouchers);
router.get('/statistic', voucherController.getStatistics);
router.get(
  '/select',
  voucherValidation.selectVouchers,
  voucherController.selectVouchers
);
router.use(adminOnly);
router.post('/', voucherValidation.createVoucher, voucherController.createVoucher);
router.get('/:id', voucherValidation.getVoucherById, voucherController.getVoucherById);

router.put('/:id', voucherValidation.updateVoucher, voucherController.updateVoucher);
router.delete('/:id', voucherValidation.deleteVoucher, voucherController.deleteVoucher);
router.post('/:id/restore', voucherValidation.restoreVoucher, voucherController.restoreVoucher);
router.post('/apply/:bookingId', voucherValidation.applyVoucher, voucherController.applyVoucher);
router.post('/remove/:bookingId', voucherValidation.removeVoucher, voucherController.removeVoucher);

export default router;

