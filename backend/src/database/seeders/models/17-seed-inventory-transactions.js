import Inventory from '../../../modules/inventories/inventory.model.js';
import InventoryTransaction from '../../../modules/inventory-transactions/inventory-transaction.model.js';
import { UserUUID } from './02-seed-users.js';

const getDate = (daysFromNow) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date;
};

export const seedInventoryTransactions = async () => {
  try {
    console.log('🌱 Starting inventory transaction seeding...');

    const existingTransactions = await InventoryTransaction.count();
    if (existingTransactions > 0) {
      console.log(`⚠️  Inventory transactions table already contains ${existingTransactions} records. Skipping inventory transaction seeding.`);
      return;
    }

    const inventories = await Inventory.findAll({
      attributes: ['id', 'hotelId', 'supplyItemId']
    });

    if (inventories.length === 0) {
      console.log('⚠️  No inventories found. Skipping inventory transaction seeding.');
      return;
    }

    const sampleTransactions = [];
    const staff = [UserUUID.STAFF1];

    for (let i = 0; i < 20; i++) {
      const inv = inventories[i % inventories.length];
      const isIn = i % 3 !== 0;
      const quantity = isIn
        ? Math.floor(Math.random() * 50) + 20
        : Math.floor(Math.random() * 10) + 1;

      sampleTransactions.push({
        inventoryId: inv.id,
        quantity,
        transaction_type: isIn ? 'IN' : 'OUT',
        transaction_date: getDate(-40 + i),
        notes: isIn
          ? `Nhập hàng từ nhà cung cấp`
          : `Xuất hàng cho khách/phòng`,
        staffId: staff[i % staff.length]
      });
    }

    await InventoryTransaction.bulkCreate(sampleTransactions);
    console.log(`✅ Successfully seeded ${sampleTransactions.length} inventory transactions`);
  } catch (error) {
    console.error('❌ Error seeding inventory transactions:', error);
    throw error;
  }
};
