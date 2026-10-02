import Payment from '../../../modules/payments/payment.model.js';
import Booking from '../../../modules/bookings/booking.model.js';

export const seedPayments = async () => {
  try {
    console.log('🌱 Starting payment seeding...');

    const existingPayments = await Payment.count();
    if (existingPayments > 0) {
      console.log(`⚠️  Payments table already contains ${existingPayments} records. Skipping payment seeding.`);
      return;
    }

    const bookings = await Booking.findAll({
      where: { status: 'CONFIRMED' }
    });

    if (bookings.length === 0) {
      console.log('⚠️  No confirmed bookings found. Skipping payment seeding.');
      return;
    }

    const samplePayments = [];
    const methods = ['CASH', 'BANK_TRANSFER', 'VNPAY'];

    // Create payments for bookings
    for (let i = 0; i < Math.min(12, bookings.length * 2); i++) {
      const booking = bookings[Math.floor(i / 2) % bookings.length];
      const totalAmount = parseFloat(booking.totalPrice || 0);
      if (totalAmount <= 0) continue;

      // Some invoices get full payment, some partial
      const isFullPayment = i % 3 === 0;
      const paymentAmount = isFullPayment
        ? totalAmount
        : totalAmount * (0.3 + Math.random() * 0.5); // 30-80% of booking total

      samplePayments.push({
        bookingId: booking.id,
        amount: paymentAmount,
        method: methods[i % methods.length],
        transactionRef: methods[i % methods.length] !== 'CASH' ? `TRX${Date.now()}${i}` : null,
        gatewayTransactionId: methods[i % methods.length] === 'VNPAY' ? `VNP_TXN_${Date.now()}_${i}` : null,
        paidAt: new Date(),
        status: 'SUCCESS',
        type: 'CHARGE'
      });
    }

    if (samplePayments.length > 0) {
      await Payment.bulkCreate(samplePayments);
      console.log(`✅ Successfully seeded ${samplePayments.length} payments`);
    } else {
      console.log('⚠️  No payments created');
    }
  } catch (error) {
    console.error('❌ Error seeding payments:', error);
    throw error;
  }
};

