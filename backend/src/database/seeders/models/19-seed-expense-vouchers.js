import ExpenseVoucher from '../../../modules/expense-vouchers/expense-voucher.model.js';
import { HotelUUID } from './03-seed-hotels.js';
import { UserUUID } from './02-seed-users.js';

const getDate = (daysFromNow) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date;
};

export const seedExpenseVouchers = async () => {
  try {
    console.log('🌱 Starting expense voucher seeding...');

    const existingExpenses = await ExpenseVoucher.count();
    if (existingExpenses > 0) {
      console.log(`⚠️  Expense vouchers table already contains ${existingExpenses} records. Skipping expense voucher seeding.`);
      return;
    }

    const sampleExpenses = [];
    const staff = [UserUUID.STAFF1];
    const descriptions = [
      'Mua đồ dùng vệ sinh',
      'Sửa chữa thiết bị',
      'Mua đồ uống cho minibar',
      'Chi phí bảo trì',
      'Mua nguyên liệu phòng bếp',
      'Chi phí vận chuyển',
      'Mua đồ dùng phòng',
      'Chi phí điện nước',
      'Mua đồ trang trí',
      'Chi phí bảo dưỡng',
      'Mua đồ dùng văn phòng',
      'Chi phí marketing',
      'Mua đồ dùng sửa chữa',
      'Chi phí dịch vụ',
      'Mua đồ dùng khác'
    ];

    // Create 8 expense records
    for (let i = 0; i < 8; i++) {
      const hotelId = Object.values(HotelUUID)[i % 2];
      const amount = Math.floor(Math.random() * 500000) + 50000; // 50K - 550K

      sampleExpenses.push({
        description: descriptions[i % descriptions.length],
        amount,
        hotelId,
        staffId: staff[i % staff.length],
        createdAt: getDate(-15 + i)
      });
    }

    await ExpenseVoucher.bulkCreate(sampleExpenses);
    console.log(`✅ Successfully seeded ${sampleExpenses.length} expense vouchers`);
  } catch (error) {
    console.error('❌ Error seeding expense vouchers:', error);
    throw error;
  }
};

