import SupplyItem from '../../../modules/supply-items/supply-item.model.js';

// Fixed UUIDs for supply items
export const SupplyItemUUID = {
  WATER: 'dd0e8400-e29b-41d4-a716-446655440001',
  SODA: 'dd0e8400-e29b-41d4-a716-446655440002',
  BEER: 'dd0e8400-e29b-41d4-a716-446655440003',
  SNACKS: 'dd0e8400-e29b-41d4-a716-446655440004',
  TOWEL: 'dd0e8400-e29b-41d4-a716-446655440005',
  SOAP: 'dd0e8400-e29b-41d4-a716-446655440006',
  SHAMPOO: 'dd0e8400-e29b-41d4-a716-446655440007',
  TOILET_PAPER: 'dd0e8400-e29b-41d4-a716-446655440008',
  TISSUE: 'dd0e8400-e29b-41d4-a716-446655440009',
  COFFEE: 'dd0e8400-e29b-41d4-a716-446655440010',
  TEA: 'dd0e8400-e29b-41d4-a716-446655440011',
  SUGAR: 'dd0e8400-e29b-41d4-a716-446655440012',
  MILK: 'dd0e8400-e29b-41d4-a716-446655440013',
  BREAD: 'dd0e8400-e29b-41d4-a716-446655440014',
  EGG: 'dd0e8400-e29b-41d4-a716-446655440015',
  RICE: 'dd0e8400-e29b-41d4-a716-446655440016',
  CLEANER: 'dd0e8400-e29b-41d4-a716-446655440017',
  DETERGENT: 'dd0e8400-e29b-41d4-a716-446655440018',
  TRASH_BAG: 'dd0e8400-e29b-41d4-a716-446655440019',
  LIGHT_BULB: 'dd0e8400-e29b-41d4-a716-446655440020',
  BATTERY: 'dd0e8400-e29b-41d4-a716-446655440021',
  CABLE: 'dd0e8400-e29b-41d4-a716-446655440022',
  PILLOW: 'dd0e8400-e29b-41d4-a716-446655440023',
  BLANKET: 'dd0e8400-e29b-41d4-a716-446655440024',
  SHEET: 'dd0e8400-e29b-41d4-a716-446655440025',
  CURTAIN: 'dd0e8400-e29b-41d4-a716-446655440026',
  MATCHES: 'dd0e8400-e29b-41d4-a716-446655440027',
  CANDLE: 'dd0e8400-e29b-41d4-a716-446655440028',
  FLASHLIGHT: 'dd0e8400-e29b-41d4-a716-446655440029',
  FIRST_AID: 'dd0e8400-e29b-41d4-a716-446655440030',
  LAUNDRY_SVC: 'dd0e8400-e29b-41d4-a716-446655440031',
  AIRPORT_SVC: 'dd0e8400-e29b-41d4-a716-446655440032',
  MASSAGE_SVC: 'dd0e8400-e29b-41d4-a716-446655440033',
  LATE_CHECKOUT_FEE_ITEM: 'dd0e8400-e29b-41d4-a716-446655440034',
  EXTRA_GUEST_FEE_ITEM: 'dd0e8400-e29b-41d4-a716-446655440035'
};

const sampleSupplyItems = [
  { id: SupplyItemUUID.WATER, name: 'Nước Suối', category: 'Đồ Uống', unit: 'Chai' },
  { id: SupplyItemUUID.SODA, name: 'Nước Ngọt', category: 'Đồ Uống', unit: 'Lon' },
  { id: SupplyItemUUID.BEER, name: 'Bia', category: 'Đồ Uống', unit: 'Lon' },
  { id: SupplyItemUUID.SNACKS, name: 'Bánh Kẹo', category: 'Đồ Ăn', unit: 'Gói' },
  { id: SupplyItemUUID.COFFEE, name: 'Cà Phê', category: 'Đồ Uống', unit: 'Gói' },
  { id: SupplyItemUUID.TOWEL, name: 'Khăn Tắm', category: 'Vệ Sinh', unit: 'Cái' },
  { id: SupplyItemUUID.SOAP, name: 'Xà Phòng', category: 'Vệ Sinh', unit: 'Bánh' },
  { id: SupplyItemUUID.SHAMPOO, name: 'Dầu Gội', category: 'Vệ Sinh', unit: 'Chai' },
  { id: SupplyItemUUID.TOILET_PAPER, name: 'Giấy Vệ Sinh', category: 'Vệ Sinh', unit: 'Cuộn' },
  { id: SupplyItemUUID.TISSUE, name: 'Khăn Giấy', category: 'Vệ Sinh', unit: 'Hộp' },
  { id: SupplyItemUUID.CLEANER, name: 'Nước Tẩy Rửa', category: 'Vệ Sinh', unit: 'Chai' },
  { id: SupplyItemUUID.DETERGENT, name: 'Bột Giặt', category: 'Vệ Sinh', unit: 'Gói' },
  { id: SupplyItemUUID.TRASH_BAG, name: 'Túi Rác', category: 'Vệ Sinh', unit: 'Cái' },
  { id: SupplyItemUUID.LAUNDRY_SVC, name: 'Giặt Ủi (dịch vụ)', category: 'Dịch vụ', unit: 'Kg', itemType: 'SERVICE' },
  { id: SupplyItemUUID.LATE_CHECKOUT_FEE_ITEM, name: 'Trả Phòng Muộn', category: 'Phí', unit: 'Giờ', itemType: 'FEE' },
  { id: SupplyItemUUID.EXTRA_GUEST_FEE_ITEM, name: 'Khách Thêm', category: 'Phí', unit: 'Người', itemType: 'FEE' }
];

export const seedSupplyItems = async () => {
  try {
    console.log('🌱 Starting supply item seeding...');

    const existingItems = await SupplyItem.count();
    if (existingItems > 0) {
      console.log(`⚠️  Supply items table already contains ${existingItems} records. Skipping supply item seeding.`);
      return;
    }

    await SupplyItem.bulkCreate(
      sampleSupplyItems.map((row) => ({
        ...row,
        itemType: row.itemType || 'PRODUCT'
      }))
    );
    console.log(`✅ Successfully seeded ${sampleSupplyItems.length} supply items`);
  } catch (error) {
    console.error('❌ Error seeding supply items:', error);
    throw error;
  }
};

