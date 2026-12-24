import express from 'express';
import inventoryTransactionController from './inventory-transaction.controller.js';
import inventoryTransactionValidation from './inventory-transaction.validation.js';
import { authenticate, adminOnly } from '../../middlewares/auth.middleware.js';

const router = express.Router();

router.use(authenticate, adminOnly);

router.post('/', inventoryTransactionValidation.createInventoryTransaction, inventoryTransactionController.createInventoryTransaction);
router.get('/', inventoryTransactionValidation.getAllInventoryTransactions, inventoryTransactionController.getAllInventoryTransactions);
router.get('/statistic', inventoryTransactionController.getStatistics);
router.get('/:id', inventoryTransactionValidation.getInventoryTransactionById, inventoryTransactionController.getInventoryTransactionById);
router.put('/:id', inventoryTransactionValidation.updateInventoryTransaction, inventoryTransactionController.updateInventoryTransaction);
router.delete('/:id', inventoryTransactionValidation.deleteInventoryTransaction, inventoryTransactionController.deleteInventoryTransaction);
router.post('/:id/restore', inventoryTransactionValidation.restoreInventoryTransaction, inventoryTransactionController.restoreInventoryTransaction);

export default router;

