import Booking from '../../../modules/bookings/booking.model.js';
import { UserUUID } from './02-seed-users.js';
import { HotelUUID } from './03-seed-hotels.js';
import { HotelStaffUUID } from './04-seed-hotel-staffs.js';

// Fixed UUIDs for bookings
export const BookingUUID = {
  B1: 'ff0e8400-e29b-41d4-a716-446655440001',
  B2: 'ff0e8400-e29b-41d4-a716-446655440002',
  B3: 'ff0e8400-e29b-41d4-a716-446655440003',
  B4: 'ff0e8400-e29b-41d4-a716-446655440004',
  B5: 'ff0e8400-e29b-41d4-a716-446655440005',
  B6: 'ff0e8400-e29b-41d4-a716-446655440006',
  B7: 'ff0e8400-e29b-41d4-a716-446655440007',
  B8: 'ff0e8400-e29b-41d4-a716-446655440008'
};

// Helper to calculate dates
const getDate = (daysFromNow) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + daysFromNow);
  return date;
};

export const seedBookings = async () => {
  try {
    console.log('🌱 Starting booking seeding...');

    const existingBookings = await Booking.count();
    if (existingBookings > 0) {
      console.log(`⚠️  Bookings table already contains ${existingBookings} records. Skipping booking seeding.`);
      return;
    }

    // Get room types to calculate prices
    const RoomType = (await import('../../../modules/room-types/room-type.model.js')).default;
    const roomTypes = await RoomType.findAll();
    const roomTypeMap = {};
    roomTypes.forEach(rt => {
      roomTypeMap[rt.id] = parseFloat(rt.pricePerNight);
    });

    // Get rooms with their types
    const Room = (await import('../../../modules/rooms/room.model.js')).default;
    const rooms = await Room.findAll();
    const roomMap = {};
    rooms.forEach(r => {
      roomMap[r.id] = r.typeId;
    });

    const sampleBookings = [];
    const customers = [
      UserUUID.CUSTOMER1, UserUUID.CUSTOMER2, UserUUID.CUSTOMER3, UserUUID.CUSTOMER4
    ];

    const statuses = ['PENDING', 'CONFIRMED', 'CANCELLED'];

    // Create 8 bookings with varied dates and statuses
    for (let i = 0; i < 8; i++) {
      const room = rooms[i % rooms.length];
      const roomTypePrice = roomTypeMap[room.typeId] || 500000;
      const checkinDate = getDate(-30 + (i * 2)); // Spread over 60 days
      const checkoutDate = getDate(-30 + (i * 2) + Math.floor(Math.random() * 3) + 1); // 1-3 nights
      const rentalDay = (checkoutDate - checkinDate) / (1000 * 60 * 60 * 24);
      const roomSubtotal = roomTypePrice * rentalDay;
      const extraAmount = 0; // Will be updated by booking charges seeder
      const discountAmount = 0; // Can be updated when voucher is applied
      const totalPrice = roomSubtotal;

      sampleBookings.push({
        id: Object.values(BookingUUID)[i],
        checkinDate,
        checkoutDate,
        status: statuses[i % statuses.length],
        pricePerNight: roomTypePrice,
        roomSubtotal,
        extraAmount,
        discountAmount,
        totalPrice,
        createdByStaffId: room.hotelId === HotelUUID.HOTEL2 ? HotelStaffUUID.DALAT : HotelStaffUUID.STAFF1,
        customerId: customers[i % customers.length],
        roomId: room.id,
        voucherId: null // Can be set when voucher is applied
      });
    }

    await Booking.bulkCreate(sampleBookings);
    console.log(`✅ Successfully seeded ${sampleBookings.length} bookings`);
  } catch (error) {
    console.error('❌ Error seeding bookings:', error);
    throw error;
  }
};

