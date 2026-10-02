import express from 'express';
import roomController from './room.controller.js';
import roomValidation from './room.validation.js';
import { authenticate } from '../../middlewares/auth.middleware.js';

const router = express.Router();
router.get('/booking', roomValidation.getRoomsWithBookings, roomController.getRoomsWithBookings);
router.get('/', roomValidation.getAllRooms, roomController.getAllRooms);
// router.use(authenticate);

router.post('/', roomValidation.createRoom, roomController.createRoom);
router.get('/statistic', roomController.getStatistics);
router.get('/:id', roomValidation.getRoomById, roomController.getRoomById);
router.put('/:id', roomValidation.updateRoom, roomController.updateRoom);
router.delete('/:id', roomValidation.deleteRoom, roomController.deleteRoom);
router.post('/:id/restore', roomValidation.restoreRoom, roomController.restoreRoom);

export default router;

