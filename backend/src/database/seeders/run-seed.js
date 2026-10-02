import dotenv from 'dotenv';
dotenv.config();
import { runSeeders } from './index.js';

const main = async () => {
  try {
    console.log('🌱 GreenHouse Database Seeding');
    console.log('================================');

    await runSeeders();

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
