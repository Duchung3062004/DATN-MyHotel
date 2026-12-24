import HotelStaff from '../../../modules/hotel-staff/hotel-staff.model.js';
import { HotelUUID } from './03-seed-hotels.js';
import { UserUUID } from './02-seed-users.js';
import User from '../../../modules/users/user.model.js';
import Hotel from '../../../modules/hotels/hotel.model.js';

// Fixed UUIDs for hotel staff
export const HotelStaffUUID = {
  STAFF1: 'aa0e8400-e29b-41d4-a716-446655440001',
  DALAT: 'aa0e8400-e29b-41d4-a716-446655440002'
};

const sampleHotelStaffs = [
  {
    id: HotelStaffUUID.STAFF1,
    hotelId: HotelUUID.HOTEL1,
    userId: UserUUID.STAFF1,
    position: 'Lễ Tân',
    hireDate: '2023-01-15',
    isActive: true
  },
  {
    id: HotelStaffUUID.DALAT,
    hotelId: HotelUUID.HOTEL2,
    userId: UserUUID.STAFF1,
    position: 'Lễ Tân',
    hireDate: '2023-01-15',
    isActive: true
  }
];

export const seedHotelStaffs = async () => {
  try {
    console.log('🌱 Starting hotel staff seeding...');

    const demo = await User.findOne({ where: { id: UserUUID.STAFF1, email: 'staff1@hotel.com' } });
    if (!demo || process.env.NODE_ENV === 'production') {
      console.log('Skipping demo staff assignments (no matching sample user or production database).');
      return;
    }
    // Only fill missing demo rows. Do not reactivate disabled or deleted assignments.
    for (const assignment of sampleHotelStaffs) {
      const { hotelId, userId } = assignment;
      if (!await Hotel.findByPk(hotelId)) continue;
      const [row, created] = await HotelStaff.findOrCreate({
        where: { hotelId, userId }, defaults: assignment, paranoid: false
      });
      const status = row.deletedAt || !row.isActive ? 'disabled, unchanged' : 'already active';
      console.log(`Demo staff at ${hotelId}: ${created ? 'added' : status}`);
    }
  } catch (error) {
    console.error('❌ Error seeding hotel staffs:', error);
    throw error;
  }
};

