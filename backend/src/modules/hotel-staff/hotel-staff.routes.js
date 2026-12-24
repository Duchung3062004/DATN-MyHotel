import express from 'express';
import hotelStaffController from './hotel-staff.controller.js';
import hotelStaffValidation from './hotel-staff.validation.js';
import { authenticate, adminOnly, authorize } from '../../middlewares/auth.middleware.js';
import { getHotelAccess } from '../../middlewares/hotel-access.js';
import Hotel from '../hotels/hotel.model.js';

const router = express.Router();

router.use(authenticate);

router.get('/my-hotels', authorize('staff', 'admin'), async (req, res) => {
  const { hotelIds } = await getHotelAccess(req.user);
  const items = await Hotel.findAll({
    attributes: ['id', 'name'], where: hotelIds ? { id: hotelIds } : {},
    order: [['name', 'ASC']]
  });
  res.json({ success: true, data: { items } });
});

router.use(adminOnly);
router.post('/', hotelStaffValidation.createHotelStaff, hotelStaffController.createHotelStaff);
router.get('/', hotelStaffValidation.getAllHotelStaffs, hotelStaffController.getAllHotelStaffs);
router.get('/statistic', hotelStaffController.getStatistics);
router.get('/:id', hotelStaffValidation.getHotelStaffById, hotelStaffController.getHotelStaffById);
router.put('/:id', hotelStaffValidation.updateHotelStaff, hotelStaffController.updateHotelStaff);
router.delete('/:id', hotelStaffValidation.deleteHotelStaff, hotelStaffController.deleteHotelStaff);
router.post('/:id/restore', hotelStaffValidation.restoreHotelStaff, hotelStaffController.restoreHotelStaff);

export default router;

