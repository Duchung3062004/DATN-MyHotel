import Review from '../../../modules/reviews/review.model.js';
import Booking from '../../../modules/bookings/booking.model.js';
import { UserUUID } from './02-seed-users.js';
import { Op } from 'sequelize';

export const seedReviews = async () => {
  try {
    console.log('🌱 Starting review seeding...');

    const existingReviews = await Review.count();
    if (existingReviews > 0) {
      console.log(`⚠️  Reviews table already contains ${existingReviews} records. Skipping review seeding.`);
      return;
    }

    // Get completed/confirmed bookings (those that have checkout date in the past)
    const now = new Date();
    const bookings = await Booking.findAll({
      where: {
        status: 'CONFIRMED',
        checkoutDate: { [Op.lt]: now }
      },
      limit: 8
    });

    if (bookings.length === 0) {
      console.log('⚠️  No completed bookings found. Skipping review seeding.');
      return;
    }

    const sampleReviews = [];
    const comments = [
      'Phòng sạch sẽ, dịch vụ tốt',
      'Rất hài lòng với chất lượng phục vụ',
      'Phòng đẹp, view đẹp',
      'Nhân viên thân thiện, chuyên nghiệp',
      'Giá cả hợp lý, sẽ quay lại',
      'Phòng rộng rãi, tiện nghi đầy đủ',
      'Vị trí thuận tiện, dễ di chuyển',
      'Dịch vụ tốt, đáng giá tiền',
      'Phòng sạch, không gian yên tĩnh',
      'Nhân viên nhiệt tình, hỗ trợ tốt',
      'Cơ sở vật chất tốt',
      'Trải nghiệm tuyệt vời',
      'Đáng để thử',
      'Không có gì phàn nàn',
      'Sẽ giới thiệu cho bạn bè'
    ];

    // Create reviews for some bookings (1 review per booking max due to unique constraint)
    for (let i = 0; i < Math.min(8, bookings.length); i++) {
      const booking = bookings[i];
      const rating = Math.floor(Math.random() * 2) + 4; // 4 or 5 stars

      sampleReviews.push({
        rating,
        comment: comments[i % comments.length],
        userId: booking.customerId,
        bookingId: booking.id
      });
    }

    if (sampleReviews.length > 0) {
      await Review.bulkCreate(sampleReviews);
      console.log(`✅ Successfully seeded ${sampleReviews.length} reviews`);
    } else {
      console.log('⚠️  No reviews created');
    }
  } catch (error) {
    console.error('❌ Error seeding reviews:', error);
    throw error;
  }
};

