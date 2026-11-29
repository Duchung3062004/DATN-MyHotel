import Payment from './payment.model.js';
import Booking from '../bookings/booking.model.js';
import { sequelize } from '../../config/sequelize.js';
import { getPaymentSummary } from './payment-summary.service.js';
import { recalculateBookingAmount } from '../bookings/booking-amount.helper.js';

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

  async createPayment(data) {
    const transaction = await sequelize.transaction();
    try {
      const booking = await Booking.findByPk(data.bookingId, {
        transaction,
        lock: transaction.LOCK.UPDATE
      });
      if (!booking) {
        throw new Error('Booking not found');
      }

      const paymentPayload = {
        ...data,
        // type: 'CHARGE'
      };

      if (data.method === 'CASH') {
        paymentPayload.status = 'SUCCESS';
        paymentPayload.paidAt = new Date();
      } else if (data.method === 'VNPAY' || data.method === 'BANK_TRANSFER') {
        paymentPayload.status = 'PENDING';
        paymentPayload.paidAt = null;
      }

      const payment = await Payment.create(paymentPayload, { transaction });

      if (payment.status === 'SUCCESS') {
        await booking.update(
          { status: booking.status === 'PENDING' ? 'CONFIRMED' : booking.status },
          { transaction }
        );
        await recalculateBookingAmount(booking.id, transaction);
      }

      await transaction.commit();
      return await this.getPaymentById(payment.id);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async updatePayment(id, data) {
    const payment = await Payment.findByPk(id);
    if (!payment) {
      throw new Error('Payment not found');
    }

    await payment.update(data);

    return payment;
  }

  async deletePayment(id) {
    const transaction = await sequelize.transaction();
    try {
      const payment = await Payment.findByPk(id, { transaction });
      if (!payment) {
        throw new Error('Payment not found');
      }

      await payment.destroy({ transaction });

      await transaction.commit();
      return true;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async restorePayment(id) {
    const payment = await Payment.findByPk(id, { paranoid: false });
    if (!payment) {
      throw new Error('Payment not found');
    }

    await payment.restore();
    return payment;
  }

  async getStatistics() {
    const [totalPayments, totalAmount, cash, bankTransfer] = await Promise.all([
      Payment.count(),
      Payment.sum('amount'),
      Payment.count({ where: { method: 'CASH' } }),
      Payment.count({ where: { method: 'BANK_TRANSFER' } })
    ]);

    return {
      totalPayments,
      totalAmount: totalAmount || 0,
      paymentsByMethod: { CASH: cash, BANK_TRANSFER: bankTransfer }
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

      await payment.update(
        {
          status: gatewayData.paid ? 'SUCCESS' : 'FAILED',
          paidAt: gatewayData.paid ? new Date() : null,
          gatewayTransactionId: gatewayData.transactionId || payment.gatewayTransactionId
        },
        { transaction }
      );

      const booking = await Booking.findByPk(payment.bookingId, { transaction, lock: transaction.LOCK.UPDATE });
      if (!booking) {
        throw new Error('Booking not found');
      }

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
          amount: originalPayment.amount,
          method: originalPayment.method,
          type: 'REFUND',
          status: 'SUCCESS',
          paidAt: new Date(),
          transactionRef: null,
          gatewayTransactionId: staffId ? `REFUND_BY_${staffId}` : null
        },
        { transaction }
      );

      const booking = await Booking.findByPk(bookingId, { transaction });
      if (!booking) {
        throw new Error('Booking not found');
      }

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

