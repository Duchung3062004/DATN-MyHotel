import Booking from '../bookings/booking.model.js';
import Payment from './payment.model.js';

export const getPaymentSummary = async (bookingId) => {
  const booking = await Booking.findByPk(bookingId);
  if (!booking) {
    throw new Error('Booking not found');
  }

  const payments = await Payment.findAll({
    where: { bookingId },
    order: [['createdAt', 'DESC']]
  });

  const totalPrice = parseFloat(booking.totalPrice || 0);
  const totalPaid = payments.reduce((sum, payment) => {
    if (payment.status !== 'SUCCESS') return sum;
    const amount = parseFloat(payment.amount || 0);
    return payment.type === 'REFUND' ? sum - amount : sum + amount;
  }, 0);
  const remaining = totalPrice - totalPaid;
  const paymentStatus = remaining <= 0 ? 'PAID' : totalPaid > 0 ? 'PARTIALLY_PAID' : 'UNPAID';

  return {
    totalPrice,
    totalPaid,
    remaining,
    paymentStatus,
    payments
  };
};

