import express from 'express';
import roomTypeController from './room-type.controller.js';
import roomTypeValidation from './room-type.validation.js';
import { authenticate } from '../../middlewares/auth.middleware.js';

const router = express.Router();
router.use(authenticate);

router.post('/', roomTypeValidation.createRoomType, roomTypeController.createRoomType);
router.get('/', roomTypeValidation.getAllRoomTypes, roomTypeController.getAllRoomTypes);
router.get('/statistic', roomTypeController.getStatistics);
router.get('/:id', roomTypeValidation.getRoomTypeById, roomTypeController.getRoomTypeById);
router.put('/:id', roomTypeValidation.updateRoomType, roomTypeController.updateRoomType);
router.delete('/:id', roomTypeValidation.deleteRoomType, roomTypeController.deleteRoomType);
router.post('/:id/restore', roomTypeValidation.restoreRoomType, roomTypeController.restoreRoomType);

export default router;

