import HotelStaff from '../../../modules/hotel-staff/hotel-staff.model.js';
import { HotelUUID } from './03-seed-hotels.js';
import { UserUUID } from './02-seed-users.js';

// Fixed UUIDs for hotel staff
export const HotelStaffUUID = {
  STAFF1: 'aa0e8400-e29b-41d4-a716-446655440001'
};

const sampleHotelStaffs = [
  {
    id: HotelStaffUUID.STAFF1,
    hotelId: HotelUUID.HOTEL1,
    userId: UserUUID.STAFF1,
    position: 'Lễ Tân',
    hireDate: '2023-01-15',
    isActive: true
  }
];

export const seedHotelStaffs = async () => {
  try {
    console.log('🌱 Starting hotel staff seeding...');

    const existingStaff = await HotelStaff.count();
    if (existingStaff > 0) {
      console.log(`⚠️  Hotel staffs table already contains ${existingStaff} records. Skipping hotel staff seeding.`);
      return;
    }

    await HotelStaff.bulkCreate(sampleHotelStaffs);
    console.log(`✅ Successfully seeded ${sampleHotelStaffs.length} hotel staff records`);
  } catch (error) {
    console.error('❌ Error seeding hotel staffs:', error);
    throw error;
  }
};

