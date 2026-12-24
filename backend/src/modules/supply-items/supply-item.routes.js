import express from 'express';
import supplyItemController from './supply-item.controller.js';
import supplyItemValidation from './supply-item.validation.js';
import { authenticate, adminOnly } from '../../middlewares/auth.middleware.js';

const router = express.Router();

router.use(authenticate, adminOnly);

router.post('/', supplyItemValidation.createSupplyItem, supplyItemController.createSupplyItem);
router.get('/', supplyItemValidation.getAllSupplyItems, supplyItemController.getAllSupplyItems);
router.get('/select-list', supplyItemController.getSelectList);
router.get('/statistic', supplyItemController.getStatistics);
router.get('/:id', supplyItemValidation.getSupplyItemById, supplyItemController.getSupplyItemById);
router.put('/:id', supplyItemValidation.updateSupplyItem, supplyItemController.updateSupplyItem);
router.delete('/:id', supplyItemValidation.deleteSupplyItem, supplyItemController.deleteSupplyItem);
router.post('/:id/restore', supplyItemValidation.restoreSupplyItem, supplyItemController.restoreSupplyItem);

export default router;

