import { createVNPayURL, verifyVNPayReturn } from '../../utils/vnpay.js';
import bookingService from '../bookings/booking.service.js';
import paymentService from '../payments/payment.service.js';
import { getPaymentSummary } from '../payments/payment-summary.service.js';

function extractBookingIdFromOrderInfo(orderInfo = '') {
  const matched = String(orderInfo).match(/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/);
  return matched ? matched[0] : null;
}

function extractClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim().replace('::ffff:', '');
  }

  const raw = (
    req.connection?.remoteAddress ||
    req.socket?.remoteAddress ||
    req.ip ||
    '127.0.0.1'
  )
    .replace('::ffff:', '')
    .replace('::1', '127.0.0.1');

  // ✅ Thêm dòng này: VNPay không chấp nhận 127.0.0.1
  // Khi dev local, dùng IP public giả để bypass
  if (raw === '127.0.0.1' || raw === 'localhost') {
    return '1.1.1.1';
  }

  return raw;
}

class VNPayController {
  async createPaymentUrl(req, res) {
    const { bookingId, amount } = req.body;
    const normalizedAmount = Number(amount);

    // Validate input
    if (!bookingId || !normalizedAmount || normalizedAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Thiếu hoặc sai định dạng bookingId/amount'
      });
    }

    // Lấy IP của user
    const clientIp = extractClientIp(req);

    try {
      const { paymentUrl, txnRef } = createVNPayURL({
        amount: Math.floor(normalizedAmount),   // VNPay dùng đồng VND nguyên
        orderId: bookingId,
        orderInfo: `Thanh toan dat phong #${bookingId}`,
        clientIp
      });

      await paymentService.createPayment({
        bookingId,
        amount: normalizedAmount,
        method: 'VNPAY',
        transactionRef: txnRef
      });

      return res.json({ success: true, paymentUrl });
    } catch (err) {
      console.error('VNPay create URL error:', err);
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async handleVNPayReturn(req, res) {
    const query = req.query;
    console.log('[VNPAY_RETURN] incoming', {
      txnRef: query.vnp_TxnRef,
      responseCode: query.vnp_ResponseCode,
      transactionNo: query.vnp_TransactionNo
    });
    const isValid = verifyVNPayReturn(query);

    if (!isValid) {
      console.warn('[VNPAY_RETURN] invalid signature', { txnRef: query.vnp_TxnRef });
      return res.redirect(
        `${process.env.CLIENT_URL}/payment/return?status=error&message=invalid_signature`
      );
    }

    const responseCode = query.vnp_ResponseCode;
    const txnRef = query.vnp_TxnRef;
    const amount = Number(query.vnp_Amount || 0) / 100; // VNPay trả về amount x100
    const bookingId = extractBookingIdFromOrderInfo(query.vnp_OrderInfo);
    const gatewayData = {
      transactionId: query.vnp_TransactionNo || null
    };

    // Mã 00 = thanh toán thành công
    try {
      const paid = String(responseCode || '').trim() === '00';
      if (paid) {
        await paymentService.confirmVnpayPayment(txnRef, gatewayData);
      } else {
        await paymentService.markPaymentFailed(txnRef);
      }
      console.log('[VNPAY_RETURN] booking payment updated', {
        txnRef,
        responseCode,
        transactionNo: query.vnp_TransactionNo,
        amount
      });
    } catch (err) {
      console.error('[VNPAY_RETURN] DB update error:', err);
    }

    // Redirect sang frontend kèm kết quả
    const params = new URLSearchParams({
      status: responseCode === '00' ? 'success' : 'failed',
      responseCode,
      txnRef,
      amount,
      orderInfo: query.vnp_OrderInfo || '',
    });

    return res.redirect(`${process.env.CLIENT_URL}/payment/return?${params.toString()}`);

  }

  async handleVNPayIpn(req, res) {
    const query = Object.keys(req.body || {}).length ? req.body : req.query;
    console.log('[VNPAY_IPN] incoming', {
      txnRef: query.vnp_TxnRef,
      responseCode: query.vnp_ResponseCode,
      transactionNo: query.vnp_TransactionNo
    });
    const isValid = verifyVNPayReturn(query);

    if (!isValid) {
      console.warn('[VNPAY_IPN] invalid signature', { txnRef: query.vnp_TxnRef });
      return res.json({ RspCode: '97', Message: 'Invalid signature' });
    }

    const responseCode = query.vnp_ResponseCode;
    const txnRef = query.vnp_TxnRef;
    const bookingId = extractBookingIdFromOrderInfo(query.vnp_OrderInfo);

    try {
      const booking = await bookingService.getBookingById(bookingId);
      if (!booking) {
        return res.json({ RspCode: '01', Message: 'Order not found' });
      }

      const paymentSummary = await getPaymentSummary(booking.id);
      if (paymentSummary.paymentStatus === 'PAID') {
        return res.json({ RspCode: '02', Message: 'Order already confirmed' });
      }

      const gatewayData = {
        transactionId: query.vnp_TransactionNo || null
      };

      if (String(responseCode || '').trim() === '00') {
        await paymentService.confirmVnpayPayment(txnRef, gatewayData);
      } else {
        await paymentService.markPaymentFailed(txnRef);
      }
      console.log('[VNPAY_IPN] booking payment updated', {
        txnRef,
        responseCode,
        transactionNo: query.vnp_TransactionNo
      });

      return res.json({ RspCode: '00', Message: 'Confirm success' });
    } catch (err) {
      return res.json({ RspCode: '99', Message: err.message });
    }

  }

  async getPaymentStatus(req, res) {
    const { bookingId } = req.params;
    try {
      const booking = await bookingService.getBookingById(bookingId);
      if (!booking) {
        return res.status(404).json({ success: false, message: 'Booking not found' });
      }

      const paymentSummary = await getPaymentSummary(bookingId);
      return res.json({ success: true, data: paymentSummary });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
}

export default new VNPayController();
