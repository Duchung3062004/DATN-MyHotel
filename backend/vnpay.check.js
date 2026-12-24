import assert from 'node:assert/strict';
import { test } from 'node:test';
import crypto from 'node:crypto';
import moment from 'moment';
import { createVNPayURL, verifyVNPayReturn } from './src/utils/vnpay.js';
import paymentService from './src/modules/payments/payment.service.js';
import controller from './src/modules/vnpay/vnpay.controller.js';
import Payment from './src/modules/payments/payment.model.js';
import Booking from './src/modules/bookings/booking.model.js';
import BookingCharge from './src/modules/booking-charges/booking-charge.model.js';
import { sequelize } from './src/config/sequelize.js';

process.env.VNP_TMN_CODE = 'TEST1234';
process.env.VNP_HASH_SECRET = 'test-secret-only';
process.env.VNP_URL = 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html';
process.env.VNP_RETURN_URL = 'http://localhost:6865/api/payment-vnpay/vnpay-return';
process.env.CLIENT_URL = 'http://localhost:5177';
const bookingId = '01234567-89ab-cdef-0123-456789abcdef';

// Independent VNPAY form encoding, rather than using the production serializer.
function sign(params) {
  const encode = value => encodeURIComponent(String(value)).replace(/%20/g, '+');
  const data = Object.keys(params).sort().map(key => `${encode(key)}=${encode(params[key])}`).join('&');
  return crypto.createHmac('sha512', process.env.VNP_HASH_SECRET).update(data).digest('hex');
}
function callback(overrides = {}) {
  const params = {
    vnp_Amount: '10000000', vnp_TmnCode: 'TEST1234', vnp_TxnRef: 'testtransaction',
    vnp_ResponseCode: '00', vnp_TransactionStatus: '00', vnp_TransactionNo: '123456',
    vnp_OrderInfo: 'Thanh toan dat phong 0123456789abcdef0123456789abcdef', ...overrides
  };
  return { ...params, vnp_SecureHash: sign(params) };
}
function response() {
  return {
    json(body) { this.body = body; return this; },
    redirect(url) { this.url = new URL(url); return this; }
  };
}
function fixture(t, status = 'PENDING') {
  const transaction = { LOCK: { UPDATE: 'UPDATE' }, commits: 0, rollbacks: 0,
    async commit() { this.commits++; }, async rollback() { this.rollbacks++; } };
  const payment = { bookingId, amount: '100000.00', status, updates: 0,
    async update(values) { Object.assign(this, values); this.updates++; } };
  const booking = { id: bookingId, status: 'PENDING', totalPrice: '200000.00', updates: 0,
    async update(values) { Object.assign(this, values); this.updates++; }, async reload() {} };
  t.mock.method(sequelize, 'transaction', async () => transaction);
  t.mock.method(Payment, 'findOne', async options => {
    assert.equal(options.lock, 'UPDATE');
    assert.equal(options.where.method, 'VNPAY');
    return payment;
  });
  t.mock.method(Booking, 'findByPk', async () => booking);
  t.mock.method(Payment, 'findAll', async () => [payment]);
  t.mock.method(BookingCharge, 'sum', async () => 0);
  t.mock.method(sequelize, 'query', async () => [{ rentalDays: 2, pricePerNight: 100000, discountAmount: 0 }]);
  return { payment, booking, transaction };
}

test('payment URL: correct signature, amount, GMT+7, expiry, unique alphanumeric reference', () => {
  const input = { amount: 100000, orderId: bookingId, orderInfo: 'Thanh toan dat phong 123', clientIp: '127.0.0.1' };
  const first = createVNPayURL(input);
  const second = createVNPayURL(input);
  assert.notEqual(first.txnRef, second.txnRef);
  assert.match(first.txnRef, /^[a-zA-Z0-9]{1,100}$/);
  const query = Object.fromEntries(new URL(first.paymentUrl).searchParams);
  const { vnp_SecureHash, ...params } = query;
  assert.equal(vnp_SecureHash, sign(params));
  assert.equal(query.vnp_Amount, '10000000');
  const created = moment.utc(query.vnp_CreateDate, 'YYYYMMDDHHmmss');
  const expires = moment.utc(query.vnp_ExpireDate, 'YYYYMMDDHHmmss');
  assert.equal(expires.diff(created, 'minutes'), 15);
  assert.ok(Math.abs(created.valueOf() - moment().utcOffset(7).valueOf() - 7 * 3600000) < 2000);
  assert.equal(query.vnp_ReturnUrl, process.env.VNP_RETURN_URL);
  assert.equal(verifyVNPayReturn(query), true);
});

test('reject invalid amounts and missing configuration', t => {
  const input = { orderId: bookingId, orderInfo: 'Demo', clientIp: '127.0.0.1' };
  for (const amount of [0, -1, NaN, Infinity, 1.5, 10000000000]) {
    assert.throws(() => createVNPayURL({ ...input, amount }));
  }
  const secret = process.env.VNP_HASH_SECRET;
  process.env.VNP_HASH_SECRET = '';
  t.after(() => { process.env.VNP_HASH_SECRET = secret; });
  assert.throws(() => createVNPayURL({ ...input, amount: 10000 }), /Thiếu cấu hình/);
});

test('verify callback rejects tampering, malformed signatures and repeated parameters', () => {
  const query = callback();
  assert.equal(verifyVNPayReturn(query), true);
  assert.equal(verifyVNPayReturn({ ...query, vnp_Amount: '20000000' }), false);
  assert.equal(verifyVNPayReturn({ ...query, vnp_SecureHash: 'invalid' }), false);
  assert.equal(verifyVNPayReturn({ ...query, vnp_Amount: ['10000000', '1'] }), false);
});

test('deposit success recalculates balance once; duplicate callback is idempotent', async t => {
  const { payment, booking, transaction } = fixture(t);
  const data = { amount: 10000000, paid: true, transactionId: '123456' };
  assert.equal((await paymentService.settleVnpayPayment('testtransaction', data)).alreadyConfirmed, false);
  assert.equal(payment.status, 'SUCCESS');
  assert.equal(booking.paymentStatus, 'PARTIALLY_PAID');
  assert.equal(booking.status, 'CONFIRMED');
  assert.ok(payment.paidAt instanceof Date);
  assert.equal((await paymentService.settleVnpayPayment('testtransaction', data)).alreadyConfirmed, true);
  assert.equal(payment.updates, 1);
  assert.equal(transaction.commits, 2);
});

test('wrong amount rolls back and leaves payment pending', async t => {
  const { payment, transaction } = fixture(t);
  await assert.rejects(paymentService.settleVnpayPayment('testtransaction', { amount: 1, paid: true }),
    error => error.vnpRspCode === '04');
  assert.equal(payment.status, 'PENDING');
  assert.equal(payment.updates, 0);
  assert.equal(transaction.rollbacks, 1);
});

test('unknown payment returns order-not-found', async t => {
  const { transaction } = fixture(t);
  t.mock.method(Payment, 'findOne', async () => null);
  await assert.rejects(paymentService.settleVnpayPayment('missing', { amount: 10000000, paid: true }),
    error => error.vnpRspCode === '01');
  assert.equal(transaction.rollbacks, 1);
});

test('cancelled payment fails; delayed cancellation cannot overwrite successful payment', async t => {
  const { payment, booking } = fixture(t);
  await paymentService.settleVnpayPayment('testtransaction', { amount: 10000000, paid: false });
  assert.equal(payment.status, 'FAILED');
  assert.equal(payment.paidAt, null);
  assert.equal(booking.updates, 0);
  payment.status = 'SUCCESS';
  await paymentService.settleVnpayPayment('testtransaction', { amount: 10000000, paid: false });
  assert.equal(payment.status, 'SUCCESS');
  assert.equal(payment.updates, 1);
});

test('Return redirects with original booking UUID and reports DB failure as error', async t => {
  t.mock.method(paymentService, 'settleVnpayPayment', async () => ({ payment: { bookingId, status: 'SUCCESS' } }));
  const res = response();
  await controller.handleVNPayReturn({ query: callback() }, res);
  assert.equal(res.url.searchParams.get('bookingId'), bookingId);
  assert.equal(res.url.searchParams.get('status'), 'success');
  t.mock.method(paymentService, 'settleVnpayPayment', async () => { throw new Error('DB unavailable'); });
  await controller.handleVNPayReturn({ query: callback() }, res);
  assert.equal(res.url.searchParams.get('status'), 'error');
});

test('signed VNPay return stays on the initiating website and ignores unknown origins', async t => {
  const bookingId = crypto.randomUUID();
  const previous = process.env.CLIENT_URL;
  t.after(() => { process.env.CLIENT_URL = previous; });
  const [first, second] = ['https://first.example.test', 'https://second.example.test'];
  process.env.CLIENT_URL = first + ', ' + second + '/';
  t.mock.method(paymentService, 'createPayment', async () => ({}));
  t.mock.method(paymentService, 'settleVnpayPayment', async () => ({ payment: { bookingId, status: 'SUCCESS' } }));
  for (const origin of [second, first, 'https://unknown.example.test']) {
    const res = response();
    await controller.createPaymentUrl({
      user: { role: { name: 'Admin' } }, headers: { origin }, body: { bookingId, amount: 100000 }
    }, res);
    const ref = new URL(res.body.paymentUrl).searchParams.get('vnp_TxnRef');
    assert.match(ref, /^[a-zA-Z0-9]{1,100}$/);
    const query = callback({ vnp_TxnRef: ref });
    await controller.handleVNPayReturn({ query }, res);
    assert.equal(res.url.origin, origin === second ? second : first);
    await controller.handleVNPayReturn({ query: { ...query, vnp_SecureHash: 'bad' } }, res);
    assert.equal(res.url.origin, first);
  }
});

test('IPN requires both success codes and returns appropriate duplicate/amount/signature codes', async t => {
  let data;
  t.mock.method(paymentService, 'settleVnpayPayment', async (_ref, received) => {
    data = received;
    return { payment: { status: 'FAILED' }, alreadyConfirmed: false };
  });
  const res = response();
  await controller.handleVNPayIpn({ query: callback({ vnp_TransactionStatus: '02' }) }, res);
  assert.equal(data.paid, false);
  assert.equal(res.body.RspCode, '00');
  t.mock.method(paymentService, 'settleVnpayPayment', async () => ({ payment: { status: 'SUCCESS' }, alreadyConfirmed: true }));
  await controller.handleVNPayIpn({ query: callback() }, res);
  assert.equal(res.body.RspCode, '02');
  t.mock.method(paymentService, 'settleVnpayPayment', async () => { throw Object.assign(new Error('Invalid amount'), { vnpRspCode: '04' }); });
  await controller.handleVNPayIpn({ query: callback() }, res);
  assert.equal(res.body.RspCode, '04');
  await controller.handleVNPayIpn({ query: callback({ vnp_TmnCode: 'OTHER123' }) }, res);
  assert.equal(res.body.RspCode, '97');
});

