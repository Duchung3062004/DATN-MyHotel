import express from 'express';
import voucherUsageController from './voucher-usage.controller.js';
import voucherUsageValidation from './voucher-usage.validation.js';
import { authenticate, adminOnly } from '../../middlewares/auth.middleware.js';

const router = express.Router();

router.use(authenticate, adminOnly);

// Get all voucher usages
router.get('/', voucherUsageValidation.getAllVoucherUsages, voucherUsageController.getAllVoucherUsages);

router.get('/statistic', voucherUsageController.getStatistics);

// Get voucher usage by ID
router.get('/:id', voucherUsageValidation.getVoucherUsageById, voucherUsageController.getVoucherUsageById);

// Get usage count by voucher
router.get('/voucher/:voucherId/count', voucherUsageValidation.getUsageCountByVoucher, voucherUsageController.getUsageCountByVoucher);

// Check if user has used voucher
router.get('/check/:userId/:voucherId', voucherUsageValidation.checkUserUsedVoucher, voucherUsageController.checkUserUsedVoucher);

// Create voucher usage
router.post('/', voucherUsageValidation.createVoucherUsage, voucherUsageController.createVoucherUsage);

// Update voucher usage
router.put('/:id', voucherUsageValidation.updateVoucherUsage, voucherUsageController.updateVoucherUsage);

// Delete voucher usage
router.delete('/:id', voucherUsageValidation.deleteVoucherUsage, voucherUsageController.deleteVoucherUsage);

// Restore voucher usage
router.post('/:id/restore', voucherUsageValidation.restoreVoucherUsage, voucherUsageController.restoreVoucherUsage);

export default router;
