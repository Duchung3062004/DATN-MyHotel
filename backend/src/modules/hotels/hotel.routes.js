import express from 'express';
import hotelController from './hotel.controller.js';
import hotelValidation from './hotel.validation.js';
import { authenticate, adminOnly } from '../../middlewares/auth.middleware.js';

const router = express.Router();

// Public routes (no authentication required)
router.get('/', hotelValidation.getAllHotels, hotelController.getAllHotels);
router.get('/statistic', hotelController.getStatistics);
router.get('/:id', hotelValidation.getHotelById, hotelController.getHotelById);

// Protected routes (authentication required)
router.use(authenticate, adminOnly);
router.post('/', hotelValidation.createHotel, hotelController.createHotel);
router.put('/:id', hotelValidation.updateHotel, hotelController.updateHotel);
router.delete('/:id', hotelValidation.deleteHotel, hotelController.deleteHotel);
router.post('/:id/restore', hotelValidation.restoreHotel, hotelController.restoreHotel);

export default router;

