import express from 'express';
import reviewController from './review.controller.js';
import reviewValidation from './review.validation.js';
import { authenticate } from '../../middlewares/auth.middleware.js';

const router = express.Router();

router.use(authenticate);

router.post('/', reviewValidation.createReview, reviewController.createReview);
router.get('/', reviewValidation.getAllReviews, reviewController.getAllReviews);
router.get('/statistic', reviewController.getStatistics);
router.get('/:id', reviewValidation.getReviewById, reviewController.getReviewById);
router.put('/:id', reviewValidation.updateReview, reviewController.updateReview);
router.delete('/:id', reviewValidation.deleteReview, reviewController.deleteReview);
router.post('/:id/restore', reviewValidation.restoreReview, reviewController.restoreReview);

export default router;

