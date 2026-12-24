import express from 'express';
import hotelItemController from './hotel-item.controller.js';
import hotelItemValidation from './hotel-item.validation.js';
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

router.post('/', adminOnly, hotelItemValidation.createHotelItem, hotelItemController.createHotelItem);
router.get('/', hotelItemValidation.getAllHotelItems, hotelItemController.getAllHotelItems);
router.get('/statistic', adminOnly, hotelItemController.getStatistics);
router.get('/:id', adminOnly, hotelItemValidation.getHotelItemById, hotelItemController.getHotelItemById);
router.put('/:id', adminOnly, hotelItemValidation.updateHotelItem, hotelItemController.updateHotelItem);
router.delete('/:id', adminOnly, hotelItemValidation.deleteHotelItem, hotelItemController.deleteHotelItem);
router.post('/:id/restore', adminOnly, hotelItemValidation.restoreHotelItem, hotelItemController.restoreHotelItem);

export default router;

