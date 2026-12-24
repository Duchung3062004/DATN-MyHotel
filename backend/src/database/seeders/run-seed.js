import dotenv from 'dotenv';
dotenv.config();
import { runSeeders } from './index.js';
import { sequelize } from '../../config/database.js';
import { seedHotelStaffs } from './models/04-seed-hotel-staffs.js';

const main = async () => {
  try {
    console.log('🌱 GreenHouse Database Seeding');
    console.log('================================');

    if (process.argv.includes('--demo-staff')) {
      if (!['development', 'test'].includes(process.env.NODE_ENV || 'development') ||
          !['localhost', '127.0.0.1', '::1'].includes(process.env.DB_HOST)) {
        throw new Error('Demo staff can only be seeded in a local development or test database.');
      }
      try {
        await seedHotelStaffs();
      } finally {
        await sequelize.close();
      }
    } else {
      await runSeeders();
    }

    console.log('================================');
    console.log('✅ Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Database seeding failed:', error.message);
    process.exit(1);
  }
};

// Run seeder
main();

export default main;
