import express from 'express';
import inventoryController from './inventory.controller.js';
import inventoryValidation from './inventory.validation.js';
import { authenticate, adminOnly } from '../../middlewares/auth.middleware.js';

const router = express.Router();

router.use(authenticate, adminOnly);

router.post('/', inventoryValidation.createInventory, inventoryController.createInventory);
router.get('/', inventoryValidation.getAllInventories, inventoryController.getAllInventories);
router.get('/statistic', inventoryController.getStatistics);
router.get('/:id', inventoryValidation.getInventoryById, inventoryController.getInventoryById);
router.put('/:id', inventoryValidation.updateInventory, inventoryController.updateInventory);
router.delete('/:id', inventoryValidation.deleteInventory, inventoryController.deleteInventory);
router.post('/:id/restore', inventoryValidation.restoreInventory, inventoryController.restoreInventory);

export default router;

