import express from 'express';
import roomImageController from './room-image.controller.js';
import roomImageValidation from './room-image.validation.js';
import { authenticate } from '../../middlewares/auth.middleware.js';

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
