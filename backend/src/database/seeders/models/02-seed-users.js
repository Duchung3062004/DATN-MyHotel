import User from '../../../modules/users/user.model.js';
import { RoleUUID } from './01-seed-roles.js';
import bcrypt from 'bcrypt';

// Fixed UUIDs for users
export const UserUUID = {
  ADMIN1: '880e8400-e29b-41d4-a716-446655440001',
  STAFF1: '880e8400-e29b-41d4-a716-446655440003',
  CUSTOMER1: '880e8400-e29b-41d4-a716-446655440009',
  CUSTOMER2: '880e8400-e29b-41d4-a716-446655440010',
  CUSTOMER3: '880e8400-e29b-41d4-a716-446655440011',
  CUSTOMER4: '880e8400-e29b-41d4-a716-446655440012'
};

const hashPassword = async (password) => {
  return await bcrypt.hash(password, 10);
};

export const seedUsers = async () => {
  try {
    console.log('🌱 Starting user seeding...');

    const existingUsers = await User.count();
    if (existingUsers > 0) {
      console.log(`⚠️  Users table already contains ${existingUsers} records. Skipping user seeding.`);
      return;
    }

    const passwordHash = await hashPassword('password123');

    const sampleUsers = [
      // Admins
      {
        id: UserUUID.ADMIN1,
        fullName: 'Nguyễn Văn Admin',
        email: 'admin1@hotel.com',
        phone: '0901234567',
        role_id: RoleUUID.ADMIN,
        password: passwordHash
      },
      // Staff
      {
        id: UserUUID.STAFF1,
        fullName: 'Lê Văn Lễ Tân',
        email: 'staff1@hotel.com',
        phone: '0901234569',
        // Keep staff account minimal while role list is simplified to admin/customer.
        role_id: RoleUUID.STAFF,
        password: passwordHash
      },
      // Customers
      {
        id: UserUUID.CUSTOMER1,
        fullName: 'Nguyễn Văn Khách',
        email: 'customer1@gmail.com',
        phone: '0912345678',
        role_id: RoleUUID.CUSTOMER,
        password: passwordHash
      },
      {
        id: UserUUID.CUSTOMER2,
        fullName: 'Trần Thị Hương',
        email: 'customer2@gmail.com',
        phone: '0912345679',
        role_id: RoleUUID.CUSTOMER,
        password: passwordHash
      },
      {
        id: UserUUID.CUSTOMER3,
        fullName: 'Lê Văn Minh',
        email: 'customer3@gmail.com',
        phone: '0912345680',
        role_id: RoleUUID.CUSTOMER,
        password: passwordHash
      },
      {
        id: UserUUID.CUSTOMER4,
        fullName: 'Phạm Thị Lan',
        email: 'customer4@gmail.com',
        phone: '0912345681',
        role_id: RoleUUID.CUSTOMER,
        password: passwordHash
      }
    ];

    await User.bulkCreate(sampleUsers);
    console.log(`✅ Successfully seeded ${sampleUsers.length} users`);
  } catch (error) {
    console.error('❌ Error seeding users:', error);
    throw error;
  }
};

