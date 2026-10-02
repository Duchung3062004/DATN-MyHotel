import Hotel from '../../../modules/hotels/hotel.model.js';

// Fixed UUIDs for hotels
export const HotelUUID = {
  HOTEL1: '990e8400-e29b-41d4-a716-446655440001',
  HOTEL2: '990e8400-e29b-41d4-a716-446655440002'
};

const sampleHotels = [
  {
    id: HotelUUID.HOTEL1,
    name: 'Khách Sạn Sài Gòn',
    bannerURL: 'https://res.cloudinary.com/oceanmind/image/upload/v1770358327/download_cy9yoq.jpg',
    address: '123 Đường Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh',
    phone: '0281234567',
    email: 'info@saigonhotel.com',
    hasParking: true
  },
  {
    id: HotelUUID.HOTEL2,
    name: 'Resort Đà Lạt',
    bannerURL: 'https://res.cloudinary.com/oceanmind/image/upload/v1770371236/ec5c7bdd31ea06239894a6a6577836cc_gr5aix.webp',
    address: '456 Đường Trần Hưng Đạo, Phường 1, TP. Đà Lạt',
    phone: '0263123456',
    email: 'info@dalatresort.com',
    hasParking: true
  }
];

export const seedHotels = async () => {
  try {
    console.log('🌱 Starting hotel seeding...');

    const existingHotels = await Hotel.count();
    if (existingHotels > 0) {
      console.log(`⚠️  Hotels table already contains ${existingHotels} records. Skipping hotel seeding.`);
      return;
    }

    await Hotel.bulkCreate(sampleHotels);
    console.log(`✅ Successfully seeded ${sampleHotels.length} hotels`);
  } catch (error) {
    console.error('❌ Error seeding hotels:', error);
    throw error;
  }
};

