import Inventory from '../../../modules/inventories/inventory.model.js';
import { HotelUUID } from './03-seed-hotels.js';
import { SupplyItemUUID } from './07-seed-supply-items.js';

export const seedInventories = async () => {
  try {
    console.log('🌱 Starting inventory seeding...');

    const existingInventories = await Inventory.count();
    if (existingInventories > 0) {
      console.log(`⚠️  Inventories table already contains ${existingInventories} records. Skipping inventory seeding.`);
      return;
    }

    // Create inventory for supply items that are used by hotel items (PRODUCT type)
    // Only for items that have supplyItemId in hotel_items
    const sampleInventories = [
      { hotelId: HotelUUID.HOTEL1, supplyItemId: SupplyItemUUID.WATER, quantity: 200, minQuantity: 250, location: 'Kho Chính' },
      { hotelId: HotelUUID.HOTEL1, supplyItemId: SupplyItemUUID.SODA, quantity: 150, minQuantity: 40, location: 'Kho Chính' },
      { hotelId: HotelUUID.HOTEL1, supplyItemId: SupplyItemUUID.BEER, quantity: 100, minQuantity: 30, location: 'Kho Chính' },
      { hotelId: HotelUUID.HOTEL1, supplyItemId: SupplyItemUUID.SNACKS, quantity: 80, minQuantity: 25, location: 'Kho Chính' },
      // Hotel 2
      { hotelId: HotelUUID.HOTEL2, supplyItemId: SupplyItemUUID.WATER, quantity: 180, minQuantity: 50, location: 'Kho Chính' },
      { hotelId: HotelUUID.HOTEL2, supplyItemId: SupplyItemUUID.SODA, quantity: 130, minQuantity: 40, location: 'Kho Chính' },
      { hotelId: HotelUUID.HOTEL2, supplyItemId: SupplyItemUUID.BEER, quantity: 90, minQuantity: 30, location: 'Kho Chính' },
      { hotelId: HotelUUID.HOTEL2, supplyItemId: SupplyItemUUID.COFFEE, quantity: 110, minQuantity: 35, location: 'Kho Chính' }
    ];

    await Inventory.bulkCreate(sampleInventories);
    console.log(`✅ Successfully seeded ${sampleInventories.length} inventory records`);
  } catch (error) {
    console.error('❌ Error seeding inventories:', error);
    throw error;
  }
};

