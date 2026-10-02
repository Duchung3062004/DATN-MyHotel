import HotelItem from '../../../modules/hotel-items/hotel-item.model.js';
import { HotelUUID } from './03-seed-hotels.js';
import { SupplyItemUUID } from './07-seed-supply-items.js';

// Fixed UUIDs for hotel items
export const HotelItemUUID = {
  WATER1: 'ee0e8400-e29b-41d4-a716-446655440001',
  SODA1: 'ee0e8400-e29b-41d4-a716-446655440002',
  BEER1: 'ee0e8400-e29b-41d4-a716-446655440003',
  SNACKS1: 'ee0e8400-e29b-41d4-a716-446655440004',
  LAUNDRY1: 'ee0e8400-e29b-41d4-a716-446655440006',
  LATE_CHECKOUT1: 'ee0e8400-e29b-41d4-a716-446655440009',
  EXTRA_GUEST1: 'ee0e8400-e29b-41d4-a716-446655440010',
  WATER2: 'ee0e8400-e29b-41d4-a716-446655440011',
  SODA2: 'ee0e8400-e29b-41d4-a716-446655440012',
  BEER2: 'ee0e8400-e29b-41d4-a716-446655440013',
  LAUNDRY2: 'ee0e8400-e29b-41d4-a716-446655440016',
  LATE_CHECKOUT2: 'ee0e8400-e29b-41d4-a716-446655440018',
  EXTRA_GUEST2: 'ee0e8400-e29b-41d4-a716-446655440019',
  COFFEE2: 'ee0e8400-e29b-41d4-a716-446655440015'
};

const sampleHotelItems = [
  // Hotel 1
  { id: HotelItemUUID.WATER1, hotelId: HotelUUID.HOTEL1, costPrice: 5000, sellPrice: 15000, isActive: true, supplyItemId: SupplyItemUUID.WATER },
  { id: HotelItemUUID.SODA1, hotelId: HotelUUID.HOTEL1, costPrice: 8000, sellPrice: 25000, isActive: true, supplyItemId: SupplyItemUUID.SODA },
  { id: HotelItemUUID.BEER1, hotelId: HotelUUID.HOTEL1, costPrice: 12000, sellPrice: 35000, isActive: true, supplyItemId: SupplyItemUUID.BEER },
  { id: HotelItemUUID.SNACKS1, hotelId: HotelUUID.HOTEL1, costPrice: 10000, sellPrice: 30000, isActive: true, supplyItemId: SupplyItemUUID.SNACKS },
  { id: HotelItemUUID.COFFEE2, hotelId: HotelUUID.HOTEL1, costPrice: 5000, sellPrice: 20000, isActive: true, supplyItemId: SupplyItemUUID.COFFEE },
  { id: HotelItemUUID.LAUNDRY1, hotelId: HotelUUID.HOTEL1, costPrice: null, sellPrice: 50000, isActive: true, supplyItemId: SupplyItemUUID.LAUNDRY_SVC },
  { id: HotelItemUUID.LATE_CHECKOUT1, hotelId: HotelUUID.HOTEL1, costPrice: null, sellPrice: 100000, isActive: true, supplyItemId: SupplyItemUUID.LATE_CHECKOUT_FEE_ITEM },
  { id: HotelItemUUID.EXTRA_GUEST1, hotelId: HotelUUID.HOTEL1, costPrice: null, sellPrice: 200000, isActive: true, supplyItemId: SupplyItemUUID.EXTRA_GUEST_FEE_ITEM },
  // Hotel 2
  { id: HotelItemUUID.WATER2, hotelId: HotelUUID.HOTEL2, costPrice: 5000, sellPrice: 15000, isActive: true, supplyItemId: SupplyItemUUID.WATER },
  { id: HotelItemUUID.SODA2, hotelId: HotelUUID.HOTEL2, costPrice: 8000, sellPrice: 25000, isActive: true, supplyItemId: SupplyItemUUID.SODA },
  { id: HotelItemUUID.BEER2, hotelId: HotelUUID.HOTEL2, costPrice: 12000, sellPrice: 35000, isActive: true, supplyItemId: SupplyItemUUID.BEER },
  { id: HotelItemUUID.LAUNDRY2, hotelId: HotelUUID.HOTEL2, costPrice: null, sellPrice: 50000, isActive: true, supplyItemId: SupplyItemUUID.LAUNDRY_SVC },
  { id: HotelItemUUID.LATE_CHECKOUT2, hotelId: HotelUUID.HOTEL2, costPrice: null, sellPrice: 100000, isActive: true, supplyItemId: SupplyItemUUID.LATE_CHECKOUT_FEE_ITEM },
  { id: HotelItemUUID.EXTRA_GUEST2, hotelId: HotelUUID.HOTEL2, costPrice: null, sellPrice: 200000, isActive: true, supplyItemId: SupplyItemUUID.EXTRA_GUEST_FEE_ITEM }
];

export const seedHotelItems = async () => {
  try {
    console.log('🌱 Starting hotel item seeding...');

    const existingItems = await HotelItem.count();
    if (existingItems > 0) {
      console.log(`⚠️  Hotel items table already contains ${existingItems} records. Skipping hotel item seeding.`);
      return;
    }

    await HotelItem.bulkCreate(sampleHotelItems);
    console.log(`✅ Successfully seeded ${sampleHotelItems.length} hotel items`);
  } catch (error) {
    console.error('❌ Error seeding hotel items:', error);
    throw error;
  }
};

