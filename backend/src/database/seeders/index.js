import { sequelize } from '../../config/database.js';
import { seedRoles } from './models/01-seed-roles.js';
import { seedUsers } from './models/02-seed-users.js';
import { seedHotels } from './models/03-seed-hotels.js';
import { seedHotelStaffs } from './models/04-seed-hotel-staffs.js';
import { seedRoomTypes } from './models/05-seed-room-types.js';
import { seedRooms } from './models/06-seed-rooms.js';
import { seedRoomImages } from './models/12-seed-room-images.js';
import { seedSupplyItems } from './models/07-seed-supply-items.js';
import { seedHotelItems } from './models/08-seed-hotel-items.js';
import { seedInventories } from './models/09-seed-inventories.js';
import { seedBookings } from './models/10-seed-bookings.js';
import { seedVouchers } from './models/11-seed-vouchers.js';
import { seedBookingCharges } from './models/13-seed-booking-charges.js';
import { seedPayments } from './models/16-seed-payments.js';
import { seedInventoryTransactions } from './models/17-seed-inventory-transactions.js';
import { seedExpenseVouchers } from './models/19-seed-expense-vouchers.js';
import { seedReviews } from './models/20-seed-reviews.js';

export const runSeeders = async () => {
  try {
    console.log('🚀 Starting database seeding process...');

    // Test database connection
    await sequelize.authenticate();
    console.log('✅ Database connection established');

    // Run seeders in strict dependency order
    await seedRoles();
    await seedUsers();
    await seedHotels();
    await seedHotelStaffs();
    await seedRoomTypes();
    await seedRooms();
    await seedRoomImages();
    await seedSupplyItems();
    await seedHotelItems();
    await seedInventories();
    await seedBookings();
    await seedVouchers();
    await seedBookingCharges();
    await seedPayments();
    await seedInventoryTransactions();
    await seedExpenseVouchers();
    await seedReviews();

    console.log('🎉 All seeders completed successfully!');

    return {
      success: true
    };
  } catch (error) {
    console.error('❌ Seeding process failed:', error);
    throw error;
  } finally {
    // Close database connection
    await sequelize.close();
    console.log('🔌 Database connection closed');
  }
};
