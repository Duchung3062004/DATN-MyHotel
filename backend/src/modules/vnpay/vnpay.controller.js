import { createVNPayURL, verifyVNPayReturn } from '../../utils/vnpay.js';
import bookingService from '../bookings/booking.service.js';
import paymentService from '../payments/payment.service.js';
import { validate as isUuid } from 'uuid';
import { getHotelAccess } from '../../middlewares/hotel-access.js';
import { createHash } from 'node:crypto';
import { clientAppUrl, clientOrigins } from '../../config/client-urls.js';

// A browser session belongs to one origin. Keep a short site identifier inside
// the signed transaction reference when checkout starts on a secondary site.
function sitePrefix(origin) {
  return 'W' + createHash('sha256').update(origin).digest('hex').slice(0, 12);
}

function extractClientIp(req) {
  return String(req.ip || req.socket?.remoteAddress || '127.0.0.1')
    .replace(/^::ffff:/, '').replace(/^::1$/, '127.0.0.1');
}

function gatewayData(query) {
  return {
    amount: /^\d+$/.test(query.vnp_Amount || '') ? Number(query.vnp_Amount) : NaN,
    paid: query.vnp_ResponseCode === '00' && query.vnp_TransactionStatus === '00',
    transactionId: query.vnp_TransactionNo || null
  };
}

function validCallback(query) {
  return verifyVNPayReturn(query) && query.vnp_TmnCode === process.env.VNP_TMN_CODE;
}

class VNPayController {
  async createPaymentUrl(req, res) {
    const { bookingId, amount } = req.body || {};
    const normalizedAmount = Number(amount);
    if (!isUuid(bookingId) || !['string', 'number'].includes(typeof amount) ||
        !Number.isSafeInteger(normalizedAmount) || normalizedAmount <= 0 || normalizedAmount > 99999999) {
      return res.status(400).json({ success: false, message: 'Thiếu hoặc sai định dạng bookingId/amount' });
    }

    try {
      const scope = await getHotelAccess(req.user);
      const site = clientAppUrl(req.headers?.origin);
      const prefix = site === clientAppUrl() ? '' : sitePrefix(site);
      const { paymentUrl, txnRef } = createVNPayURL({
        amount: normalizedAmount,
        orderId: prefix + bookingId,
        orderInfo: `Thanh toan dat phong ${String(bookingId).replace(/[^a-zA-Z0-9]/g, '')}`,
        clientIp: extractClientIp(req)
      });
      await paymentService.createPayment({
        bookingId, amount: normalizedAmount, method: 'VNPAY', transactionRef: txnRef
      }, scope);
      return res.json({ success: true, paymentUrl });
    } catch (err) {
      console.error('[VNPAY_CREATE]', err.message);
      return res.status(err.status || 500).json({
        success: false, code: err.code,
        message: err.status ? err.message : 'Không thể tạo liên kết VNPay. Vui lòng kiểm tra cấu hình thanh toán.'
      });
    }
  }

  // Local demo fallback: settle the signed Return as well as IPN.
  async handleVNPayReturn(req, res) {
    const query = req.query;
    const params = new URLSearchParams();
    let site = clientAppUrl();
    if (!validCallback(query)) {
      params.set('status', 'error');
      params.set('message', 'invalid_signature');
    } else {
      params.set('responseCode', query.vnp_ResponseCode || '');
      params.set('txnRef', query.vnp_TxnRef || '');
      params.set('amount', String(Number(query.vnp_Amount) / 100));
      params.set('orderInfo', query.vnp_OrderInfo || '');
      const reference = String(query.vnp_TxnRef || '');
      if (reference.startsWith('W')) {
        site = clientOrigins().find(origin => reference.startsWith(sitePrefix(origin))) || site;
      }
      try {
        const result = await paymentService.settleVnpayPayment(query.vnp_TxnRef, gatewayData(query));
        params.set('bookingId', result.payment.bookingId);
        params.set('status', result.payment.status === 'SUCCESS' ? 'success' : 'failed');
        console.log('[VNPAY_RETURN]', { txnRef: query.vnp_TxnRef, status: result.payment.status });
      } catch (err) {
        console.error('[VNPAY_RETURN]', err.message);
        params.set('status', 'error');
        params.set('message', 'payment_confirmation_failed');
      }
    }
    return res.redirect(`${site}/payment/return?${params.toString()}`);
  }

  async handleVNPayIpn(req, res) {
    const query = Object.keys(req.body || {}).length ? req.body : req.query;
    if (!validCallback(query)) {
      return res.json({ RspCode: '97', Message: 'Invalid signature' });
    }
    try {
      const result = await paymentService.settleVnpayPayment(query.vnp_TxnRef, gatewayData(query));
      console.log('[VNPAY_IPN]', { txnRef: query.vnp_TxnRef, status: result.payment.status });
      return res.json(result.alreadyConfirmed
        ? { RspCode: '02', Message: 'Order already confirmed' }
        : { RspCode: '00', Message: 'Confirm success' });
    } catch (err) {
      console.error('[VNPAY_IPN]', err.message);
      return res.json({ RspCode: err.vnpRspCode || '99', Message: err.vnpRspCode ? err.message : 'Confirmation failed' });
    }
  }

  async getPaymentStatus(req, res, next) {
    const { bookingId } = req.params;
    try {
      const scope = await getHotelAccess(req.user);
      const booking = await bookingService.getBookingById(bookingId, false, scope);
      if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
      return res.json({ success: true, data: booking.paymentSummary });
    } catch (err) {
      return next(err);
    }
  }
}

export default new VNPayController();
