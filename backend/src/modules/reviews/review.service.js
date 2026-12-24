import Booking from '../bookings/booking.model.js';
import Hotel from '../hotels/hotel.model.js';
import RoomType from '../room-types/room-type.model.js';
import Room from '../rooms/room.model.js';
import User from '../users/user.model.js';
import Review from './review.model.js';
import { Op, fn, col } from 'sequelize';

class ReviewService {
  async getAllReviews(filters = {}) {
    const { page = 1, limit = 10, search, userId, bookingId, rating, includeDeleted = false, hotelId } = filters;
    const offset = (page - 1) * limit;

    const whereClause = {};

    if (userId) whereClause.userId = userId;
    if (bookingId) whereClause.bookingId = bookingId;
    if (rating) whereClause.rating = parseInt(rating);
    if (hotelId) whereClause['$booking.room.hotelId$'] = hotelId;
    if (search) {
      whereClause[Op.or] = [
        { comment: { [Op.like]: `%${search}%` } }
      ];
    }

    const include = [
      {
        model: Booking,
        as: 'booking',
        required: false,
        include: [
          {
            model: Room,
            as: 'room',
            required: false,
            include: [
              {
                model: RoomType,
                as: 'type',
                required: false
              },
              {
                model: Hotel,
                as: 'hotel',
                required: false
              }
            ]
          }
        ]
      },
      {
        model: User,
        as: 'user',
        attributes: ['id', 'fullName'],
        required: false
      }
    ];

    const { count, rows } = await Review.findAndCountAll({
      where: whereClause,
      include: include,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
      paranoid: !includeDeleted,
      subQuery: false
    });

    return {
      items: rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    };
  }

  async getReviewById(id, includeDeleted = false) {
    return await Review.findByPk(id, {
      paranoid: !includeDeleted
    });
  }

  async createReview(data) {
    return await Review.create(data);
  }

  async updateReview(id, data) {
    const review = await Review.findByPk(id);
    if (!review) {
      throw new Error('Review not found');
    }

    await review.update(data);
    return review;
  }

  async deleteReview(id) {
    const review = await Review.findByPk(id);
    if (!review) {
      throw new Error('Review not found');
    }

    await review.destroy();
    return true;
  }

  async restoreReview(id) {
    const review = await Review.findByPk(id, { paranoid: false });
    if (!review) {
      throw new Error('Review not found');
    }

    await review.restore();
    return review;
  }

  async getStatistics() {
    const [totalReviews, averageRating, ratingStats] = await Promise.all([
      Review.count(),
      Review.aggregate('rating', 'avg'),
      Review.findAll({
        attributes: ['rating', [fn('COUNT', col('rating')), 'count']],
        group: ['rating'],
        raw: true
      })
    ]);

    const totalByStar = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0
    };

    ratingStats.forEach((item) => {
      const star = Number(item.rating);
      if (totalByStar[star] !== undefined) {
        totalByStar[star] = Number(item.count) || 0;
      }
    });

    return {
      totalReviews,
      totalByStar,
      averageRating: parseFloat(averageRating) || 0
    };
  }
}

export default new ReviewService();

