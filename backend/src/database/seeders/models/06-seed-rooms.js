import Room from '../../../modules/rooms/room.model.js';
import { HotelUUID } from './03-seed-hotels.js';
import { RoomTypeUUID } from './05-seed-room-types.js';

// Fixed UUIDs for rooms
export const RoomUUID = {
  R101: 'cc0e8400-e29b-41d4-a716-446655440001',
  R102: 'cc0e8400-e29b-41d4-a716-446655440002',
  R201: 'cc0e8400-e29b-41d4-a716-446655440006',
  R202: 'cc0e8400-e29b-41d4-a716-446655440007',
  R401: 'cc0e8400-e29b-41d4-a716-446655440014',
  R402: 'cc0e8400-e29b-41d4-a716-446655440015',
  R501: 'cc0e8400-e29b-41d4-a716-446655440019',
  R502: 'cc0e8400-e29b-41d4-a716-446655440020'
};

const sampleRooms = [
  // Hotel 1 - Standard
  { id: RoomUUID.R101, number: '101', floor: 1, bedSingle: 0, bedDouble: 1, hasBalcony: false, capacity: 2, status: 'AVAILABLE', hotelId: HotelUUID.HOTEL1, typeId: RoomTypeUUID.STANDARD1 },
  { id: RoomUUID.R102, number: '102', floor: 1, bedSingle: 0, bedDouble: 1, hasBalcony: false, capacity: 2, status: 'AVAILABLE', hotelId: HotelUUID.HOTEL1, typeId: RoomTypeUUID.STANDARD1 },
  { id: RoomUUID.R201, number: '201', floor: 2, bedSingle: 0, bedDouble: 1, hasBalcony: true, capacity: 2, status: 'AVAILABLE', hotelId: HotelUUID.HOTEL1, typeId: RoomTypeUUID.DELUXE1 },
  { id: RoomUUID.R202, number: '202', floor: 2, bedSingle: 0, bedDouble: 1, hasBalcony: true, capacity: 2, status: 'LOCK', hotelId: HotelUUID.HOTEL1, typeId: RoomTypeUUID.DELUXE1 },
  // Hotel 2 - Standard
  { id: RoomUUID.R401, number: '401', floor: 1, bedSingle: 2, bedDouble: 0, hasBalcony: false, capacity: 2, status: 'AVAILABLE', hotelId: HotelUUID.HOTEL2, typeId: RoomTypeUUID.STANDARD2 },
  { id: RoomUUID.R402, number: '402', floor: 1, bedSingle: 2, bedDouble: 0, hasBalcony: false, capacity: 2, status: 'AVAILABLE', hotelId: HotelUUID.HOTEL2, typeId: RoomTypeUUID.STANDARD2 },
  { id: RoomUUID.R501, number: '501', floor: 2, bedSingle: 0, bedDouble: 1, hasBalcony: true, capacity: 2, status: 'AVAILABLE', hotelId: HotelUUID.HOTEL2, typeId: RoomTypeUUID.DELUXE2 },
  { id: RoomUUID.R502, number: '502', floor: 2, bedSingle: 0, bedDouble: 1, hasBalcony: true, capacity: 2, status: 'LOCK', hotelId: HotelUUID.HOTEL2, typeId: RoomTypeUUID.DELUXE2 }
];

export const seedRooms = async () => {
  try {
    console.log('🌱 Starting room seeding...');

    const existingRooms = await Room.count();
    if (existingRooms > 0) {
      console.log(`⚠️  Rooms table already contains ${existingRooms} records. Skipping room seeding.`);
      return;
    }

    await Room.bulkCreate(sampleRooms);
    console.log(`✅ Successfully seeded ${sampleRooms.length} rooms`);
  } catch (error) {
    console.error('❌ Error seeding rooms:', error);
    throw error;
  }
};

