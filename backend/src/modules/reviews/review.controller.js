import reviewService from './review.service.js';

class ReviewController {
  async getAllReviews(req, res) {
    try {
      const filters = req.reviewOwnerId ? { ...req.query, userId: req.reviewOwnerId, includeDeleted: false } : req.query;
      const result = await reviewService.getAllReviews(filters);

      res.status(200).json({
        success: true,
        message: 'Reviews retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get all reviews error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve reviews',
        code: 'GET_REVIEWS_FAILED'
      });
    }
  }

  async getReviewById(req, res) {
    try {
      const { id } = req.params;
      const review = await reviewService.getReviewById(id);

      if (!review) {
        return res.status(404).json({
          success: false,
          message: 'Review not found',
          code: 'REVIEW_NOT_FOUND'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Review retrieved successfully',
        data: { review }
      });
    } catch (error) {
      console.error('Get review by ID error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve review',
        code: 'GET_REVIEW_FAILED'
      });
    }
  }

  async createReview(req, res) {
    try {
      const review = await reviewService.createReview(req.body);

      res.status(201).json({
        success: true,
        message: 'Review created successfully',
        data: { review }
      });
    } catch (error) {
      console.error('Create review error:', error);

      res.status(400).json({
        success: false,
        message: error.message || 'Failed to create review',
        code: 'CREATE_REVIEW_FAILED'
      });
    }
  }

  async updateReview(req, res) {
    try {
      const { id } = req.params;
      const review = await reviewService.updateReview(id, req.body);

      res.status(200).json({
        success: true,
        message: 'Review updated successfully',
        data: { review }
      });
    } catch (error) {
      console.error('Update review error:', error);

      if (error.message === 'Review not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'REVIEW_NOT_FOUND'
        });
      }

      res.status(400).json({
        success: false,
        message: error.message || 'Failed to update review',
        code: 'UPDATE_REVIEW_FAILED'
      });
    }
  }

  async deleteReview(req, res) {
    try {
      const { id } = req.params;
      await reviewService.deleteReview(id);

      res.status(200).json({
        success: true,
        message: 'Review deleted successfully'
      });
    } catch (error) {
      console.error('Delete review error:', error);

      if (error.message === 'Review not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'REVIEW_NOT_FOUND'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to delete review',
        code: 'DELETE_REVIEW_FAILED'
      });
    }
  }

  async restoreReview(req, res) {
    try {
      const { id } = req.params;
      const review = await reviewService.restoreReview(id);

      res.status(200).json({
        success: true,
        message: 'Review restored successfully',
        data: { review }
      });
    } catch (error) {
      console.error('Restore review error:', error);

      if (error.message === 'Review not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'REVIEW_NOT_FOUND'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to restore review',
        code: 'RESTORE_REVIEW_FAILED'
      });
    }
  }

  async getStatistics(req, res) {
    try {
      const result = await reviewService.getStatistics();
      res.status(200).json({
        success: true,
        message: 'Review statistics retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get review statistics error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve review statistics',
        code: 'GET_STATISTICS_FAILED'
      });
    }
  }
}

export default new ReviewController();

