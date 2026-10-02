import Role from '../../../modules/roles/role.model.js';

// Fixed UUIDs for consistent seeding
export const RoleUUID = {
  ADMIN: '770e8400-e29b-41d4-a716-446655440001',
  STAFF: '770e8400-e29b-41d4-a716-446655440002',
  CUSTOMER: '770e8400-e29b-41d4-a716-446655440003'
};

const sampleRoles = [
  {
    id: RoleUUID.ADMIN,
    name: 'Admin',
    description: 'Administrative access to manage hotels, rooms, and users',
    isActive: true
  },
  {
    id: RoleUUID.STAFF,
    name: 'Staff',
    description: 'Hotel staff with operational access',
    isActive: true
  },
  {
    id: RoleUUID.CUSTOMER,
    name: 'Customer',
    description: 'Regular customer role',
    isActive: true
  }
];

export const seedRoles = async () => {
  try {
    console.log('🌱 Starting role seeding...');

    const existingRoles = await Role.count();
    if (existingRoles > 0) {
      console.log(`⚠️  Roles table already contains ${existingRoles} records. Skipping role seeding.`);
      return;
    }

    await Role.bulkCreate(sampleRoles);
    console.log(`✅ Successfully seeded ${sampleRoles.length} roles`);
  } catch (error) {
    console.error('❌ Error seeding roles:', error);
    throw error;
  }
};

