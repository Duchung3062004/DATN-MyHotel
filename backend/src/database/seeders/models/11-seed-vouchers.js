import Voucher from '../../../modules/vouchers/voucher.model.js';
import { HotelUUID } from './03-seed-hotels.js';

// Fixed UUIDs for vouchers
export const VoucherUUID = {
  V1: '110e8400-e29b-41d4-a716-446655440001',
  V2: '110e8400-e29b-41d4-a716-446655440002',
  V3: '110e8400-e29b-41d4-a716-446655440003',
  V4: '110e8400-e29b-41d4-a716-446655440004'
};

const getDate = (daysFromNow) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date;
};

const sampleVouchers = [
  {
    id: VoucherUUID.V1,
    hotelId: HotelUUID.HOTEL1,
    code: 'SUMMER2024',
    name: 'Giảm Giá Mùa Hè',
    description: 'Giảm 20% cho đơn từ 1 triệu',
    discountType: 'PERCENT',
    discountValue: 20,
    maxDiscount: 200000,
    minOrderAmount: 1000000,
    startAt: getDate(-30),
    endAt: getDate(60),
    usageLimit: 50,
    perUserLimit: 2,
    appliesTo: 'TOTAL',
    isActive: true
  },
  {
    id: VoucherUUID.V2,
    hotelId: HotelUUID.HOTEL1,
    code: 'FIXED100K',
    name: 'Giảm 100K',
    description: 'Giảm cố định 100,000 VNĐ',
    discountType: 'FIXED',
    discountValue: 100000,
    maxDiscount: null,
    minOrderAmount: 500000,
    startAt: getDate(-20),
    endAt: getDate(40),
    usageLimit: 100,
    perUserLimit: 1,
    appliesTo: 'TOTAL',
    isActive: true
  },
  {
    id: VoucherUUID.V3,
    hotelId: HotelUUID.HOTEL2,
    code: 'DALAT50',
    name: 'Giảm 50% Đà Lạt',
    description: 'Giảm 50% tối đa 500K cho phòng',
    discountType: 'PERCENT',
    discountValue: 50,
    maxDiscount: 500000,
    minOrderAmount: 800000,
    startAt: getDate(-15),
    endAt: getDate(45),
    usageLimit: 30,
    perUserLimit: 1,
    appliesTo: 'ROOM',
    isActive: true
  },
  {
    id: VoucherUUID.V4,
    hotelId: null, // Global voucher
    code: 'WELCOME10',
    name: 'Chào Mừng',
    description: 'Giảm 10% cho khách mới',
    discountType: 'PERCENT',
    discountValue: 10,
    maxDiscount: 150000,
    minOrderAmount: 300000,
    startAt: getDate(-10),
    endAt: getDate(50),
    usageLimit: 200,
    perUserLimit: 1,
    appliesTo: 'TOTAL',
    isActive: true
  },
];

export const seedVouchers = async () => {
  try {
    console.log('🌱 Starting voucher seeding...');

    const existingVouchers = await Voucher.count();
    if (existingVouchers > 0) {
      console.log(`⚠️  Vouchers table already contains ${existingVouchers} records. Skipping voucher seeding.`);
      return;
    }

    await Voucher.bulkCreate(sampleVouchers);
    console.log(`✅ Successfully seeded ${sampleVouchers.length} vouchers`);
  } catch (error) {
    console.error('❌ Error seeding vouchers:', error);
    throw error;
  }
};

