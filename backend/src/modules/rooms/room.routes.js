import express from 'express';
import roomController from './room.controller.js';
import roomValidation from './room.validation.js';
import { authenticate, authorize } from '../../middlewares/auth.middleware.js';
import { getHotelAccess, accessError } from '../../middlewares/hotel-access.js';
import Room from './room.model.js';

const router = express.Router();
const operations = [authenticate, authorize('staff', 'admin'), async (req, res, next) => {
  req.hotelAccess = await getHotelAccess(req.user);
  const { hotelIds } = req.hotelAccess;
  if (hotelIds) {
    const target = req.body?.hotelId ?? req.query.hotelId;
    const current = req.params.id && await Room.findByPk(req.params.id, { paranoid: false });
    if ((target && !hotelIds.includes(target)) || (req.params.id && !hotelIds.includes(current?.hotelId))) {
      throw accessError(403, 'HOTEL_NOT_ASSIGNED', 'Bạn chưa được phân công tại khách sạn này');
    }
  }
  next();
}];
router.get('/booking', operations, roomValidation.getRoomsWithBookings, roomController.getRoomsWithBookings);
router.get('/', roomValidation.getAllRooms, roomController.getAllRooms);

router.post('/', operations, roomValidation.createRoom, roomController.createRoom);
router.get('/statistic', operations, roomController.getStatistics);
router.get('/:id', roomValidation.getRoomById, roomController.getRoomById);
router.put('/:id', operations, roomValidation.updateRoom, roomController.updateRoom);
router.delete('/:id', operations, roomValidation.deleteRoom, roomController.deleteRoom);
router.post('/:id/restore', operations, roomValidation.restoreRoom, roomController.restoreRoom);

export default router;

