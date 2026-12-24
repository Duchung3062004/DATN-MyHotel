import express from 'express';
import expenseVoucherController from './expense-voucher.controller.js';
import expenseVoucherValidation from './expense-voucher.validation.js';
import { authenticate, adminOnly } from '../../middlewares/auth.middleware.js';

const router = express.Router();

router.use(authenticate, adminOnly);

router.post('/', expenseVoucherValidation.createExpenseVoucher, expenseVoucherController.createExpenseVoucher);
router.get('/', expenseVoucherValidation.getAllExpenseVouchers, expenseVoucherController.getAllExpenseVouchers);
router.get('/statistic', expenseVoucherController.getStatistics);
router.get('/:id', expenseVoucherValidation.getExpenseVoucherById, expenseVoucherController.getExpenseVoucherById);
router.put('/:id', expenseVoucherValidation.updateExpenseVoucher, expenseVoucherController.updateExpenseVoucher);
router.delete('/:id', expenseVoucherValidation.deleteExpenseVoucher, expenseVoucherController.deleteExpenseVoucher);
router.post('/:id/restore', expenseVoucherValidation.restoreExpenseVoucher, expenseVoucherController.restoreExpenseVoucher);

export default router;

