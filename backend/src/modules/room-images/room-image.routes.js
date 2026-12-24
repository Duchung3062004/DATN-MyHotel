import express from 'express';
import roomImageController from './room-image.controller.js';
import roomImageValidation from './room-image.validation.js';
import { authenticate, authorize } from '../../middlewares/auth.middleware.js';
import { getHotelAccess, accessError } from '../../middlewares/hotel-access.js';
import Room from '../rooms/room.model.js';
import RoomImage from './room-image.model.js';

const router = express.Router();

router.use(authenticate);

// Get all room images
router.get('/', roomImageValidation.getAllRoomImages, roomImageController.getAllRoomImages);

router.get('/statistic', roomImageController.getStatistics);

// Get room image by ID
router.get('/:id', roomImageValidation.getRoomImageById, roomImageController.getRoomImageById);

// Get all images for a room
router.get('/room/:roomId', roomImageValidation.getImagesByRoomId, roomImageController.getImagesByRoomId);

// Get main image for a room
router.get('/room/:roomId/main', roomImageValidation.getMainImageByRoomId, roomImageController.getMainImageByRoomId);

// Create room image
router.use(authorize('admin', 'staff'));
router.use(['/:id', '/'], async (req, res, next) => {
  const { hotelIds } = await getHotelAccess(req.user);
  const image = req.params.id && await RoomImage.findByPk(req.params.id, { paranoid: false });
  const roomId = req.params.id ? image?.roomId : req.body?.roomId;
  if (hotelIds) {
    const room = roomId && await Room.findByPk(roomId);
    if (!hotelIds.includes(room?.hotelId)) throw accessError(403, 'HOTEL_NOT_ASSIGNED', 'Hotel not assigned');
  }
  if (req.params.id && req.body) delete req.body.roomId;
  next();
});
router.post('/', roomImageValidation.createRoomImage, roomImageController.createRoomImage);

// Update room image
router.put('/:id', roomImageValidation.updateRoomImage, roomImageController.updateRoomImage);

// Set as main image
router.patch('/:id/main', roomImageValidation.setMainImage, roomImageController.setMainImage);

// Update display order
router.patch('/:id/order', roomImageValidation.updateDisplayOrder, roomImageController.updateDisplayOrder);

// Delete room image
router.delete('/:id', roomImageValidation.deleteRoomImage, roomImageController.deleteRoomImage);

// Restore room image
router.post('/:id/restore', roomImageValidation.restoreRoomImage, roomImageController.restoreRoomImage);

export default router;
