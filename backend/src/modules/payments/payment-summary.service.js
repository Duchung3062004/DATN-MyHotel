import Booking from '../bookings/booking.model.js';
import Payment from './payment.model.js';

export const getPaymentSummary = async (bookingId, transaction) => {
  const booking = await Booking.findByPk(bookingId, { transaction });
  if (!booking) {
    throw new Error('Booking not found');
  }

  const payments = await Payment.findAll({
    where: { bookingId },
    transaction,
    order: [['createdAt', 'DESC']]
  });

  return summarizePayments(booking, payments);
};

export function summarizePayments(booking, payments = []) {
  const totalPrice = parseFloat(booking.totalPrice || 0);
  const totalPaid = payments.reduce((sum, payment) => {
    if (payment.status !== 'SUCCESS') return sum;
    const amount = parseFloat(payment.amount || 0);
    return payment.type === 'REFUND' ? sum - amount : sum + amount;
  }, 0);
  const remaining = totalPrice - totalPaid;
  const paymentStatus = booking.status === 'CANCELLED' ? 'UNPAID'
    : remaining <= 0 ? 'PAID' : totalPaid > 0 ? 'PARTIALLY_PAID' : 'UNPAID';

  return {
    totalPrice,
    totalPaid,
    remaining,
    paymentStatus,
    payments
  };
}

