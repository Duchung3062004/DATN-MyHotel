import { QueryTypes } from 'sequelize';
import { sequelize } from '../../config/sequelize.js';
import Booking from './booking.model.js';
import BookingCharge from '../booking-charges/booking-charge.model.js';
import Payment from '../payments/payment.model.js';
import { NotFoundError } from '../../utils/errors.js';

/**
 * Recalculate and persist booking financial fields.
 * Must be called inside an existing transaction (t).
 *
 * Formula:
 *   extraAmount   = manual extras plus all current service charges
 *   discountAmount = unchanged (from voucher, set at booking creation)
 *   roomSubtotal  = pricePerNight * rentalDays
 *   totalPrice    = roomSubtotal + extraAmount - discountAmount
 *
 * After updating booking, check payment consistency (same net paid logic as payment summary).
 *
 * @param {string} bookingId
 * @param {import('sequelize').Transaction} t
 * @returns {Promise<import('./booking.model.js').default>}
 */
export async function recalculateBookingAmount(bookingId, t, chargeDelta = 0) {
  const booking = await Booking.findByPk(bookingId, { transaction: t, paranoid: true });
  if (!booking) {
    throw new NotFoundError('Booking not found');
  }

  const extraAmountRaw = await BookingCharge.sum('amount', {
    where: { bookingId },
    transaction: t,
    paranoid: true
  });
  // The stored total also contains manual fees entered at reception.
  const extraAmount = Math.max(Number(extraAmountRaw || 0), Number(booking.extraAmount || 0) + chargeDelta);

  const rows = await sequelize.query(
    'SELECT DATEDIFF(`checkoutDate`, `checkinDate`) AS rentalDays, `pricePerNight`, `discountAmount` FROM `bookings` WHERE `id` = :bookingId AND `deletedAt` IS NULL LIMIT 1',
    { replacements: { bookingId }, transaction: t, type: QueryTypes.SELECT }
  );

  if (!rows || rows.length === 0) {
    throw new NotFoundError('Booking not found');
  }

  const row = rows[0];
  const rentalDays = Number(row.rentalDays) || 0;
  const pricePerNight = parseFloat(row.pricePerNight || 0);
  const discountAmount = parseFloat(row.discountAmount || 0);

  const roomSubtotal = pricePerNight * rentalDays;
  const totalPrice = Math.max(0, roomSubtotal + extraAmount - discountAmount);

  await booking.update(
    {
      roomSubtotal,
      extraAmount,
      totalPrice
    },
    { transaction: t }
  );

  const payments = await Payment.findAll({
    where: { bookingId },
    transaction: t,
    paranoid: true
  });

  const totalPriceNum = parseFloat(totalPrice);
  let totalPaid = 0;
  for (const payment of payments) {
    if (payment.status !== 'SUCCESS') continue;
    const amount = parseFloat(payment.amount || 0);
    totalPaid += payment.type === 'REFUND' ? -amount : amount;
  }

  const remaining = totalPriceNum - totalPaid;
  const paymentStatus =
    remaining <= 0 ? 'PAID' : totalPaid > 0 ? 'PARTIALLY_PAID' : 'UNPAID';

  await booking.update({ paymentStatus }, { transaction: t });
  await booking.reload({ transaction: t });

  return booking;
}
