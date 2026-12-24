import Payment from './payment.model.js';
import Booking from '../bookings/booking.model.js';
import Room from '../rooms/room.model.js';
import { accessError } from '../../middlewares/hotel-access.js';
import { sequelize } from '../../config/sequelize.js';
import { getPaymentSummary } from './payment-summary.service.js';
import { recalculateBookingAmount } from '../bookings/booking-amount.helper.js';

// Call while holding the booking lock, including on edits and restores.
function validateBankReference(receipt, payments) {
  if (receipt.method !== 'BANK_TRANSFER' || receipt.status !== 'SUCCESS') return;
  const reference = receipt.gatewayTransactionId;
  if (typeof reference !== 'string' || !reference.trim()) {
    throw accessError(400, 'MISSING_REFERENCE', 'Vui lòng nhập mã giao dịch ngân hàng');
  }
  const duplicate = payments.some(item =>
    item.id !== receipt.id && item.method === 'BANK_TRANSFER' && item.status === 'SUCCESS' &&
    item.gatewayTransactionId?.trim().toLowerCase() === reference.trim().toLowerCase()
  );
  if (duplicate) {
    throw accessError(409, 'DUPLICATE_TRANSFER', 'Mã chuyển khoản đã được ghi nhận cho đơn này');
  }
}

class PaymentService {
  async getAllPayments(filters = {}) {
    const { page = 1, limit = 10, bookingId, method, includeDeleted = false } = filters;
    const offset = (page - 1) * limit;

    const whereClause = {};

    if (bookingId) whereClause.bookingId = bookingId;
    if (method) whereClause.method = method;

    const { count, rows } = await Payment.findAndCountAll({
      where: whereClause,
      include: [{ model: Booking, as: 'booking' }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
      paranoid: !includeDeleted
    });

    return {
      items: rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    };
  }

  async getPaymentById(id, includeDeleted = false) {
    return await Payment.findByPk(id, {
      include: [{ model: Booking, as: 'booking' }],
      paranoid: !includeDeleted
    });
  }

  async createPayment(data, scope) {
    return sequelize.transaction(async transaction => {
      const booking = await Booking.findByPk(data.bookingId, {
        transaction,
        lock: transaction.LOCK.UPDATE
      });
      const room = scope.hotelIds && booking && await Room.findByPk(booking.roomId, { transaction });
      if (!booking || (scope.customerId && booking.customerId !== scope.customerId) ||
          (scope.hotelIds && !scope.hotelIds.includes(room?.hotelId))) {
        throw accessError(404, 'BOOKING_NOT_FOUND', 'Không tìm thấy đơn đặt phòng');
      }
      if (['CANCELLED', 'CHECKED_OUT'].includes(booking.status)) {
        throw accessError(400, 'BOOKING_CLOSED', 'Đơn đặt phòng đã đóng');
      }
      const { remaining, totalPaid, payments } = await getPaymentSummary(booking.id, transaction);
      const refund = data.type === 'REFUND';
      const amount = Number(data.amount);
      if (!Number.isSafeInteger(amount) || amount <= 0 || amount > (refund ? totalPaid : remaining)) {
        throw accessError(400, 'INVALID_PAYMENT_AMOUNT', refund
          ? 'Số tiền hoàn vượt quá số tiền đã thu' : 'Số tiền vượt quá số dư cần thanh toán');
      }
      const online = data.method === 'VNPAY';
      const status = online ? 'PENDING' : 'SUCCESS';
      validateBankReference({ ...data, status }, payments);
      const payment = await Payment.create({
        ...data, amount, type: refund ? 'REFUND' : 'CHARGE',
        status,
        paidAt: online ? null : data.paidAt || new Date()
      }, { transaction });

      if (payment.status === 'SUCCESS') {
        if (!refund && booking.status === 'PENDING') await booking.update({ status: 'CONFIRMED' }, { transaction });
        await recalculateBookingAmount(booking.id, transaction);
      }

      return payment;
    });
  }

  async modifyReceipt(id, action, data = {}) {
    return sequelize.transaction(async transaction => {
      const payment = await Payment.findByPk(id, {
        paranoid: action !== 'restore', transaction, lock: transaction.LOCK.UPDATE
      });
      if (!payment) throw accessError(404, 'PAYMENT_NOT_FOUND', 'Payment not found');
      if (payment.method === 'VNPAY' || data.method === 'VNPAY') {
        throw accessError(400, 'GATEWAY_CONTROLLED', 'Giao dịch VNPay do cổng thanh toán xác nhận');
      }
      const booking = await Booking.findByPk(payment.bookingId, { transaction, lock: transaction.LOCK.UPDATE });
      if (!booking || ['CHECKED_OUT', 'CANCELLED'].includes(booking.status)) {
        throw accessError(400, 'BOOKING_CLOSED', 'Đơn đã đóng');
      }
      if (action === 'delete') await payment.destroy({ transaction });
      else if (action === 'restore') await payment.restore({ transaction });
      else await payment.update(data, {
        fields: ['method', 'type', 'status', 'amount', 'gatewayTransactionId', 'transactionRef', 'paidAt'], transaction
      });
      const { totalPaid, remaining, paymentStatus, payments } = await getPaymentSummary(booking.id, transaction);
      if (action !== 'delete') validateBankReference(payment, payments);
      if (totalPaid < 0 || remaining < 0) throw accessError(400, 'INVALID_BALANCE', 'Số dư không hợp lệ');
      await booking.update({ paymentStatus }, { transaction });
      return payment;
    });
  }

  updatePayment(id, data) {
    return this.modifyReceipt(id, 'update', data);
  }

  deletePayment(id) {
    return this.modifyReceipt(id, 'delete');
  }

  restorePayment(id) {
    return this.modifyReceipt(id, 'restore');
  }

  async getStatistics() {
    const [totalPayments, charges, refunds, cash, bankTransfer, vnpay] = await Promise.all([
      Payment.count(),
      Payment.sum('amount', { where: { status: 'SUCCESS', type: 'CHARGE' } }),
      Payment.sum('amount', { where: { status: 'SUCCESS', type: 'REFUND' } }),
      Payment.count({ where: { method: 'CASH' } }),
      Payment.count({ where: { method: 'BANK_TRANSFER' } }),
      Payment.count({ where: { method: 'VNPAY' } })
    ]);
    return {
      totalPayments, totalAmount: Number(charges || 0) - Number(refunds || 0),
      paymentsByMethod: { CASH: cash, BANK_TRANSFER: bankTransfer, VNPAY: vnpay }
    };
  }

  async getPaymentSummaryByBookingId(bookingId) {
    return getPaymentSummary(bookingId);
  }

  async getPaymentsByBooking(bookingId, includeDeleted = false) {
    return Payment.findAll({
      where: { bookingId },
      order: [['createdAt', 'DESC']],
      paranoid: !includeDeleted
    });
  }

  async settleVnpayPayment(transactionRef, gatewayData = {}) {
    const transaction = await sequelize.transaction();
    try {
      const payment = await Payment.findOne({
        where: { transactionRef, method: 'VNPAY', type: 'CHARGE' },
        transaction,
        lock: transaction.LOCK.UPDATE
      });

      if (!payment) {
        throw Object.assign(new Error('Payment not found'), { vnpRspCode: '01' });
      }

      if (!Number.isSafeInteger(gatewayData.amount) || gatewayData.amount !== Math.round(Number(payment.amount) * 100)) {
        throw Object.assign(new Error('Invalid payment amount'), { vnpRspCode: '04' });
      }

      if (payment.status !== 'PENDING') {
        await transaction.commit();
        return { payment, alreadyConfirmed: true };
      }

      const booking = await Booking.findByPk(payment.bookingId, { transaction, lock: transaction.LOCK.UPDATE });
      if (!booking) throw new Error('Booking not found');
      if (gatewayData.paid) {
        const { remaining } = await getPaymentSummary(booking.id, transaction);
        if (['CANCELLED', 'CHECKED_OUT'].includes(booking.status) || Number(payment.amount) > remaining) {
          throw Object.assign(new Error('Booking closed or balance changed'), { vnpRspCode: '04' });
        }
        if (booking.status === 'PENDING') await booking.update({ status: 'CONFIRMED' }, { transaction });
      }

      await payment.update(
        {
          status: gatewayData.paid ? 'SUCCESS' : 'FAILED',
          paidAt: gatewayData.paid ? new Date() : null,
          gatewayTransactionId: gatewayData.transactionId || payment.gatewayTransactionId
        },
        { transaction }
      );

      if (gatewayData.paid) await recalculateBookingAmount(booking.id, transaction);

      await transaction.commit();

      return { payment, booking, alreadyConfirmed: false };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async refundPayment(bookingId, staffId = null, externalTransaction = null, skipRecalculate = false) {
    const transaction = externalTransaction || await sequelize.transaction();
    const shouldCommit = !externalTransaction;
    try {
      const booking = await Booking.findByPk(bookingId, { transaction, lock: transaction.LOCK.UPDATE });
      if (!booking) throw accessError(404, 'BOOKING_NOT_FOUND', 'Booking not found');
      const { totalPaid } = await getPaymentSummary(bookingId, transaction);
      if (totalPaid <= 0) throw accessError(400, 'NO_BALANCE', 'Không còn tiền để hoàn');
      const originalPayment = await Payment.findOne({
        where: {
          bookingId,
          type: 'CHARGE',
          status: 'SUCCESS'
        },
        order: [['createdAt', 'ASC']],
        transaction
      });

      if (!originalPayment) {
        throw new Error('Successful charge payment not found');
      }

      const refundPayment = await Payment.create(
        {
          bookingId,
          amount: totalPaid,
          method: originalPayment.method,
          type: 'REFUND',
          status: 'SUCCESS',
          paidAt: new Date(),
          transactionRef: null,
          gatewayTransactionId: staffId ? `REFUND_BY_${staffId}` : null
        },
        { transaction }
      );

      if (!skipRecalculate) {
        await recalculateBookingAmount(bookingId, transaction);
      }

      if (shouldCommit) {
        await transaction.commit();
      }

      return { refundPayment, booking };
    } catch (error) {
      if (shouldCommit) {
        await transaction.rollback();
      }
      throw error;
    }
  }
}

export default new PaymentService();

