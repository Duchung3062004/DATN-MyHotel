import express from 'express';
import reviewController from './review.controller.js';
import reviewValidation from './review.validation.js';
import { authenticate, adminOnly } from '../../middlewares/auth.middleware.js';
import { accessError } from '../../middlewares/hotel-access.js';
import Booking from '../bookings/booking.model.js';
import Review from './review.model.js';

const router = express.Router();

router.use(authenticate);

router.post('/', reviewValidation.createReview, async (req, res, next) => {
  const { bookingId, rating, comment } = req.body;
  const booking = await Booking.findOne({ where: { id: bookingId, customerId: req.user.id, status: 'CHECKED_OUT' } });
  if (!booking) throw accessError(403, 'REVIEW_NOT_ALLOWED', 'Chỉ có thể đánh giá đơn đã trả phòng của bạn');
  req.body = { bookingId, rating, comment, userId: req.user.id };
  next();
}, reviewController.createReview);
router.use(async (req, res, next) => {
  if (req.user.role?.name?.toLowerCase() === 'admin') return next();
  if (req.method === 'GET' && req.path === '/') {
    req.reviewOwnerId = req.user.id;
    return next();
  }
  const id = req.path.split('/')[1];
  if (!await Review.findOne({ where: { id, userId: req.user.id } })) {
    throw accessError(404, 'REVIEW_NOT_FOUND', 'Review not found');
  }
  next();
});
router.get('/', reviewValidation.getAllReviews, reviewController.getAllReviews);
router.get('/statistic', reviewController.getStatistics);
router.get('/:id', reviewValidation.getReviewById, reviewController.getReviewById);
router.put('/:id', reviewValidation.updateReview, (req, res, next) => {
  req.body = Object.fromEntries(Object.entries(req.body).filter(([field]) => ['rating', 'comment'].includes(field)));
  next();
}, reviewController.updateReview);
router.delete('/:id', reviewValidation.deleteReview, reviewController.deleteReview);
router.post('/:id/restore', adminOnly, reviewValidation.restoreReview, reviewController.restoreReview);

export default router;

