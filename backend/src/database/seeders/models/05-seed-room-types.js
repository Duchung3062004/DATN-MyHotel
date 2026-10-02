import RoomType from '../../../modules/room-types/room-type.model.js';
import { HotelUUID } from './03-seed-hotels.js';

// Fixed UUIDs for room types
export const RoomTypeUUID = {
  STANDARD1: 'bb0e8400-e29b-41d4-a716-446655440001',
  DELUXE1: 'bb0e8400-e29b-41d4-a716-446655440002',
  STANDARD2: 'bb0e8400-e29b-41d4-a716-446655440004',
  DELUXE2: 'bb0e8400-e29b-41d4-a716-446655440005'
};

const sampleRoomTypes = [
  // Hotel 1
  {
    id: RoomTypeUUID.STANDARD1,
    name: 'Phòng Tiêu Chuẩn',
    description: 'Phòng tiêu chuẩn với giường đôi, phù hợp cho 2 người',
    pricePerNight: 500000,
    hotelId: HotelUUID.HOTEL1
  },
  {
    id: RoomTypeUUID.DELUXE1,
    name: 'Phòng Deluxe',
    description: 'Phòng deluxe rộng rãi với ban công, view đẹp',
    pricePerNight: 800000,
    hotelId: HotelUUID.HOTEL1
  },
  // Hotel 2
  {
    id: RoomTypeUUID.STANDARD2,
    name: 'Phòng Tiêu Chuẩn',
    description: 'Phòng tiêu chuẩn view núi',
    pricePerNight: 600000,
    hotelId: HotelUUID.HOTEL2
  },
  {
    id: RoomTypeUUID.DELUXE2,
    name: 'Phòng Deluxe',
    description: 'Phòng deluxe với lò sưởi',
    pricePerNight: 900000,
    hotelId: HotelUUID.HOTEL2
  }
];

export const seedRoomTypes = async () => {
  try {
    console.log('🌱 Starting room type seeding...');

    const existingTypes = await RoomType.count();
    if (existingTypes > 0) {
      console.log(`⚠️  Room types table already contains ${existingTypes} records. Skipping room type seeding.`);
      return;
    }

    await RoomType.bulkCreate(sampleRoomTypes);
    console.log(`✅ Successfully seeded ${sampleRoomTypes.length} room types`);
  } catch (error) {
    console.error('❌ Error seeding room types:', error);
    throw error;
  }
};

