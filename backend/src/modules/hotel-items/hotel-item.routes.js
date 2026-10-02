import express from 'express';
import hotelItemController from './hotel-item.controller.js';
import hotelItemValidation from './hotel-item.validation.js';
import { authenticate } from '../../middlewares/auth.middleware.js';

const router = express.Router();

router.use(authenticate);

router.post('/', hotelItemValidation.createHotelItem, hotelItemController.createHotelItem);
router.get('/', hotelItemValidation.getAllHotelItems, hotelItemController.getAllHotelItems);
router.get('/statistic', hotelItemController.getStatistics);
router.get('/:id', hotelItemValidation.getHotelItemById, hotelItemController.getHotelItemById);
router.put('/:id', hotelItemValidation.updateHotelItem, hotelItemController.updateHotelItem);
router.delete('/:id', hotelItemValidation.deleteHotelItem, hotelItemController.deleteHotelItem);
router.post('/:id/restore', hotelItemValidation.restoreHotelItem, hotelItemController.restoreHotelItem);

export default router;

