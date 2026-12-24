import paymentService from './payment.service.js';
import { getHotelAccess } from '../../middlewares/hotel-access.js';

class PaymentController {
  async getAllPayments(req, res, next) {
    try {
      const filters = req.query;
      const result = await paymentService.getAllPayments(filters);

      return res.status(200).json({ success: true, data: result });
    } catch (error) {
      return next(error);
    }
  }

  async getPaymentById(req, res, next) {
    try {
      const { id } = req.params;
      const payment = await paymentService.getPaymentById(id);

      if (!payment) {
        return res.status(404).json({ success: false, message: 'Payment not found', code: 'PAYMENT_NOT_FOUND' });
      }

      return res.status(200).json({ success: true, data: { payment } });
    } catch (error) {
      return next(error);
    }
  }

  async createPayment(req, res, next) {
    try {
      const { bookingId, amount, method, type, paidAt, transactionRef, gatewayTransactionId } = req.body;
      const payment = await paymentService.createPayment({
        bookingId, amount, method, type, paidAt, transactionRef, gatewayTransactionId
      }, await getHotelAccess(req.user));

      return res.status(201).json({ success: true, data: { payment } });
    } catch (error) {
      return next(error);
    }
  }

  async updatePayment(req, res, next) {
    try {
      const { id } = req.params;
      const payment = await paymentService.updatePayment(id, req.body);

      return res.status(200).json({ success: true, data: { payment } });
    } catch (error) {
      if (error.message === 'Payment not found') {
        return res.status(404).json({ success: false, message: error.message, code: 'PAYMENT_NOT_FOUND' });
      }
      return next(error);
    }
  }

  async deletePayment(req, res, next) {
    try {
      const { id } = req.params;
      await paymentService.deletePayment(id);

      return res.status(200).json({ success: true, data: true });
    } catch (error) {
      if (error.message === 'Payment not found') {
        return res.status(404).json({ success: false, message: error.message, code: 'PAYMENT_NOT_FOUND' });
      }
      return next(error);
    }
  }

  async restorePayment(req, res, next) {
    try {
      const { id } = req.params;
      const payment = await paymentService.restorePayment(id);

      return res.status(200).json({ success: true, data: { payment } });
    } catch (error) {
      if (error.message === 'Payment not found') {
        return res.status(404).json({ success: false, message: error.message, code: 'PAYMENT_NOT_FOUND' });
      }
      return next(error);
    }
  }

  async getStatistics(req, res, next) {
    try {
      const result = await paymentService.getStatistics();
      return res.status(200).json({ success: true, data: result });
    } catch (error) {
      return next(error);
    }
  }

  async refundPayment(req, res, next) {
    try {
      const { bookingId } = req.params;
      const staffId = req.user.id;
      const result = await paymentService.refundPayment(bookingId, staffId);
      return res.status(200).json({ success: true, data: result });
    } catch (err) {
      return next(err);
    }
  }

  async getPaymentsByBooking(req, res, next) {
    try {
      const { bookingId } = req.params;
      const result = await paymentService.getPaymentsByBooking(bookingId, req.query.includeDeleted === 'true');
      return res.status(200).json({ success: true, data: result });
    } catch (err) {
      return next(err);
    }
  }
}

export default new PaymentController();

