import express from 'express';
import roomTypeController from './room-type.controller.js';
import roomTypeValidation from './room-type.validation.js';
import { getHotelAccess, accessError } from '../../middlewares/hotel-access.js';
import { authenticate, authorize, adminOnly } from '../../middlewares/auth.middleware.js';

const router = express.Router();
router.use(authenticate, authorize('admin', 'staff'), async (req, res, next) => {
  const { hotelIds } = await getHotelAccess(req.user);
  if (hotelIds && req.query.hotelId && !hotelIds.includes(req.query.hotelId)) {
    throw accessError(403, 'HOTEL_NOT_ASSIGNED', 'Hotel not assigned');
  }
  req.catalogFilters = hotelIds
    ? { ...req.query, hotelId: req.query.hotelId || hotelIds, includeDeleted: false }
    : req.query;
  next();
});

router.post('/', adminOnly, roomTypeValidation.createRoomType, roomTypeController.createRoomType);
router.get('/', roomTypeValidation.getAllRoomTypes, roomTypeController.getAllRoomTypes);
router.get('/statistic', adminOnly, roomTypeController.getStatistics);
router.get('/:id', adminOnly, roomTypeValidation.getRoomTypeById, roomTypeController.getRoomTypeById);
router.put('/:id', adminOnly, roomTypeValidation.updateRoomType, roomTypeController.updateRoomType);
router.delete('/:id', adminOnly, roomTypeValidation.deleteRoomType, roomTypeController.deleteRoomType);
router.post('/:id/restore', adminOnly, roomTypeValidation.restoreRoomType, roomTypeController.restoreRoomType);

export default router;

