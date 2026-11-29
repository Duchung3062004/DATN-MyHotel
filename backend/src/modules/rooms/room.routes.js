import express from 'express';
import roomController from './room.controller.js';
import roomValidation from './room.validation.js';
import { authenticate, authorize } from '../../middlewares/auth.middleware.js';
import { getHotelAccess } from '../../middlewares/hotel-access.js';

const router = express.Router();
router.get('/booking', authenticate, authorize('Staff', 'staff', 'Admin', 'admin'),
  roomValidation.getRoomsWithBookings, async (req, res, next) => {
    req.hotelAccess = await getHotelAccess(req.user);
    next();
  }, roomController.getRoomsWithBookings);
router.get('/', roomValidation.getAllRooms, roomController.getAllRooms);

router.post('/', roomValidation.createRoom, roomController.createRoom);
router.get('/statistic', roomController.getStatistics);
router.get('/:id', roomValidation.getRoomById, roomController.getRoomById);
router.put('/:id', roomValidation.updateRoom, roomController.updateRoom);
router.delete('/:id', roomValidation.deleteRoom, roomController.deleteRoom);
router.post('/:id/restore', roomValidation.restoreRoom, roomController.restoreRoom);

export default router;

