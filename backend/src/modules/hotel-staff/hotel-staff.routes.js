import express from 'express';
import hotelStaffController from './hotel-staff.controller.js';
import hotelStaffValidation from './hotel-staff.validation.js';
import { authenticate } from '../../middlewares/auth.middleware.js';

const router = express.Router();

router.use(authenticate);

router.post('/', hotelStaffValidation.createHotelStaff, hotelStaffController.createHotelStaff);
router.get('/', hotelStaffValidation.getAllHotelStaffs, hotelStaffController.getAllHotelStaffs);
router.get('/statistic', hotelStaffController.getStatistics);
router.get('/:id', hotelStaffValidation.getHotelStaffById, hotelStaffController.getHotelStaffById);
router.put('/:id', hotelStaffValidation.updateHotelStaff, hotelStaffController.updateHotelStaff);
router.delete('/:id', hotelStaffValidation.deleteHotelStaff, hotelStaffController.deleteHotelStaff);
router.post('/:id/restore', hotelStaffValidation.restoreHotelStaff, hotelStaffController.restoreHotelStaff);

export default router;

