// Run only against a disposable, migrated and seeded local MySQL database.
import assert from 'node:assert/strict';
import { test, before, after } from 'node:test';
import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import { once } from 'node:events';

if (process.env.NODE_ENV !== 'test' || process.env.DB_HOST !== '127.0.0.1' ||
    !['myhotel_qa', 'myhotel_qa_fresh'].includes(process.env.DB_NAME) || !process.env.DB_PORT || process.env.DB_PORT === '3306') {
  throw new Error('Use an isolated local myhotel_qa database on a non-default port');
}
Object.assign(process.env, {
  JWT_SECRET: crypto.randomBytes(32).toString('hex'),
  SESSION_SECRET: crypto.randomBytes(32).toString('hex'),
  GOOGLE_CLIENT_ID: 'qa-local',
  GOOGLE_CLIENT_SECRET: 'qa-local',
  GOOGLE_CALLBACK_URL: 'http://localhost:16865/api/auth/google/callback',
  VNP_HASH_SECRET: 'local-callback-test-only',
  VNP_TMN_CODE: 'DEMO1234',
  VNP_URL: 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html',
  VNP_RETURN_URL: 'http://localhost:16865/api/payment-vnpay/vnpay-return',
  CLIENT_URL: 'http://localhost:15177'
});
const { default: App } = await import('../src/app/app.js');
const { sequelize } = await import('../src/config/sequelize.js');
const { HotelUUID } = await import('../src/database/seeders/models/03-seed-hotels.js');
const { default: Staff } = await import('../src/modules/hotel-staff/hotel-staff.model.js');
const { default: User } = await import('../src/modules/users/user.model.js');
const { default: Role } = await import('../src/modules/roles/role.model.js');
const { generateToken } = await import('../src/middlewares/auth.middleware.js');
const { HOTEL1: saigon, HOTEL2: dalat } = HotelUUID;
let server, base, admin, staff, customer, other, single, room, locked, singleUser;
const id = crypto.randomUUID().slice(0, 8);

async function api(path, who, body, status = 200, method = body ? 'POST' : 'GET') {
  const response = await fetch(base + path, {
    method, redirect: 'manual',
    headers: {
      ...(who ? { Authorization: 'Bearer ' + who.accessToken } : {}),
      ...(body ? { 'Content-Type': 'application/json' } : {})
    },
    body: body && JSON.stringify(body)
  });
  if (response.status === 302) {
    assert.equal(status, 302);
    return new URL(response.headers.get('location'));
  }
  const json = await response.json();
  if (status) assert.equal(response.status, status, method + ' ' + path.split('?')[0] + ' ' + response.status + ' ' + json.message);
  return status ? json.data ?? json : response.status;
}
const bookingBody = (start, end, overrides = {}) => ({
  roomId: room.id, customerId: customer.user.id, checkinDate: start, checkoutDate: end, ...overrides
});
const pay = (bookingId, amount, overrides = {}) => ({ bookingId, amount, method: 'CASH', ...overrides });
const link = '/payment-vnpay/create-payment-url';
const edit = (booking, body, code = 200, who = staff) => api('/bookings/' + booking.id, who, body, code, 'PUT');
function signedCallback(url, success = true) {
  const params = new URL(url).searchParams;
  const payload = new URLSearchParams({
    vnp_Amount: params.get('vnp_Amount'), vnp_TmnCode: params.get('vnp_TmnCode'),
    vnp_TxnRef: params.get('vnp_TxnRef'), vnp_ResponseCode: success ? '00' : '24',
    vnp_TransactionStatus: success ? '00' : '02', vnp_TransactionNo: '1234567'
  });
  payload.sort();
  payload.set('vnp_SecureHash', crypto.createHmac('sha512', process.env.VNP_HASH_SECRET).update(payload.toString()).digest('hex'));
  return payload;
}

before(async () => {
  const app = await new App().initialize();
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port + '/api';
  const login = email => api('/auth/login', null, { email, password: 'password123' });
  [admin, staff, customer, other] = await Promise.all(
    ['admin1@hotel.com', 'staff1@hotel.com', 'customer1@gmail.com', 'customer2@gmail.com'].map(login)
  );
  const role = await Role.findOne({ where: { name: 'Staff' } });
  singleUser = await User.create({ fullName: 'Test reception', email: id + '@example.test', role_id: role.id });
  await Staff.create({ hotelId: saigon, userId: singleUser.id, isActive: true });
  await Staff.create({ hotelId: dalat, userId: singleUser.id, isActive: false });
  single = { accessToken: generateToken({ id: singleUser.id }) };
  const all = await api('/rooms/booking?hotelId=' + dalat, staff);
  room = all.items.find(r => r.status === 'AVAILABLE');
  locked = all.items.find(r => r.status === 'LOCK');
  assert.ok(room && locked);
});

after(async () => {
  if (server) server.close();
  if (singleUser) await singleUser.destroy({ force: true });
  await sequelize.close();
});

test('operational rooms, floors, pagination, assigned hotels and staff search', async () => {
  const hotels = await api('/hotel-staff/my-hotels', staff);
  assert.deepEqual(hotels.items.map(h => h.id).sort(), [saigon, dalat].sort());
  for (const hotelId of [saigon, dalat]) {
    const all = await api('/rooms/booking?hotelId=' + hotelId, staff);
    assert.equal(all.items.length, 4);
    assert.ok(all.items.every(r => r.hotelId === hotelId));
    const floor = await api('/rooms/booking?floor=2&hotelId=' + hotelId, staff);
    assert.equal(floor.items.length, 2);
    assert.ok(floor.items.every(r => r.floor === 2));
  }
  const results = await api('/hotel-staff?search=staff1', admin);
  assert.equal(results.items.length, 2);
  assert.ok(results.items.every(row => row.user.email && row.hotel.name && !row.user.password));
  assert.equal((await api('/rooms/statistic', single)).totalRooms, 4);
  assert.equal((await api('/hotel-staff/my-hotels', single)).items.length, 1);
  await api('/rooms/booking?hotelId=' + dalat, single, undefined, 403);
  await api('/rooms/booking', customer, undefined, 403);
  await api('/hotel-staff', staff, undefined, 403);
  await api('/rooms/' + room.id, single, { status: 'LOCK' }, 403, 'PUT');
  const list = await api('/rooms?checkinDate=2090-01-01&checkoutDate=2090-01-02&limit=4');
  assert.equal(list.items.length, 4);
  assert.ok(list.items.every(r => r.images.length && r.status === 'AVAILABLE'));
  const filtered = await api('/rooms?hotelId=' + dalat + '&number=401&hasBalcony=false&capacity=1');
  assert.deepEqual(filtered.items.map(r => r.number), ['401']);
  assert.equal((await api('/rooms?hotelId=' + dalat + '&number=401&hasBalcony=true')).items.length, 0);
});

test('dashboard, administration lists, public rooms, hotel and availability', async () => {
  for (const endpoint of ['overview', 'booking-status-chart', 'revenue-chart', 'recent-bookings', 'recent-reviews',
    'low-inventory', 'top-rooms', 'expense-summary']) {
    for (const role of [admin, single]) await api('/dashboard/' + endpoint, role);
  }
  for (const endpoint of ['hotels', 'room-types', 'rooms', 'users', 'roles', 'reviews', 'hotel-staff',
    'bookings', 'inventories', 'inventory-transactions', 'hotel-items', 'payments', 'expense-vouchers',
    'supply-items', 'vouchers', 'voucher-usages', 'room-images', 'booking-charges']) {
    await api('/' + endpoint, admin);
  }
  await api('/hotels/' + dalat);
  const publicRoom = (await api('/rooms/' + room.id)).room;
  assert.ok(publicRoom.bookings.every(b => !b.customerId && !b.totalPrice));
  await api('/bookings?status=CHECKED_IN', staff);
  await api('/bookings?status=CHECKED_OUT', staff);
});

test('role controls and account registration', async () => {
  const identity = { email: id + 'qa@example.com', fullName: 'Test customer', password: 'Qa-test-12345', role_id: admin.user.role_id };
  const result = await api('/auth/register', null, identity, 201);
  assert.equal(result.user.role.name.toLowerCase(), 'customer');
  await api('/users/' + customer.user.id, customer, { role_id: admin.user.role_id }, 403, 'PUT');
  await api('/roles', customer, undefined, 403);
  await api('/users/' + admin.user.id, staff, undefined, 403);
  const matches = await api('/users?search=' + encodeURIComponent(customer.user.email), staff);
  assert.ok(matches.items.some(u => u.id === customer.user.id && !u.password));
  assert.equal((await api('/users?role_id=' + admin.user.role_id, staff)).items.length, 0);
  await api('/payments', customer, undefined, 403);
  for (const path of ['inventories', 'expense-vouchers', 'inventory-transactions', 'voucher-usages', 'supply-items']) {
    await api('/' + path, single, undefined, 403);
  }
  await api('/hotel-items?hotelId=' + dalat, single, undefined, 403);
  await api('/room-types?hotelId=' + dalat, single, undefined, 403);
  await api('/room-images', single, { roomId: room.id, imageURL: 'https://example.invalid/test' }, 403);
  await api('/hotels', staff, {}, 403);
  await api('/vouchers', customer, {}, 403);
  await api('/bookings', null, undefined, 401);
});

test('refresh token, verified login and single-use reset link via mock transport', async t => {
  const credentials = { email: id + 'reset@example.com', fullName: 'QA Reset', password: 'Initial-test123' };
  const registered = await api('/auth/register', null, credentials, 201);
  const { accessToken, refreshToken, user } = registered;
  await api('/auth/refresh-token', null, { refreshToken: accessToken }, 401);
  await api('/bookings', { accessToken: refreshToken }, undefined, 401);
  const refreshed = await api('/auth/refresh-token', null, { refreshToken });
  await api('/bookings', refreshed);
  await api('/auth/google-login', null, { userId: user.id }, 404);
  const google = await api('/auth/google', null, undefined, 302);
  assert.ok(google.searchParams.get('state'));
  assert.notEqual((await api('/auth/google', null, undefined, 302)).searchParams.get('state'), google.searchParams.get('state'));
  await api('/auth/google/success', null, { token: accessToken, refreshToken: other.refreshToken }, 401);
  await api('/auth/google/success', null, { token: accessToken, refreshToken });
  let captured;
  t.mock.method(nodemailer, 'createTransport', () => ({
    sendMail: async mail => { captured = mail; }
  }));
  Object.assign(process.env, { EMAIL_HOST: 'mock.invalid', EMAIL_PORT: '587', EMAIL_USER: 'test@example.com', EMAIL_PASS: 'mock' });
  await api('/auth/forgot-password', null, { email: user.email });
  assert.equal(captured.to, user.email);
  const reset = new URL(captured.text.split('\n').at(-1));
  const data = { ...Object.fromEntries(new URLSearchParams(reset.hash.slice(1))), password: 'Updated-pw-123' };
  const { exp, iat } = JSON.parse(Buffer.from(data.token.split('.')[1], 'base64url').toString('utf8'));
  assert.equal(exp - iat, 15 * 60);
  await api('/auth/reset-password', null, data);
  await api('/auth/reset-password', null, data, 400);
  await api('/auth/login', null, { email: user.email, password: data.password });
});

test('admin assignment changes appear immediately, with no duplicate rows after removal', async () => {
  const account = await User.create({ fullName: 'New staff', email: id + 'newstaff@example.test', role_id: staff.user.role_id });
  const accountToken = { accessToken: generateToken({ id: account.id }) };
  const assignment = { hotelId: dalat, userId: account.id, position: 'Reception', isActive: true };
  const count = async () => (await api('/hotel-staff/my-hotels', accountToken)).items.length;
  try {
    assert.equal(await count(), 0);
    const { hotelStaff } = await api('/hotel-staff', admin, assignment, 201);
    const url = '/hotel-staff/' + hotelStaff.id;
    assert.equal(await count(), 1);
    await api(url, admin, { isActive: false }, 200, 'PUT');
    assert.equal(await count(), 0);
    await api(url, admin, undefined, 200, 'DELETE');
    const restored = await api('/hotel-staff', admin, assignment, 201);
    assert.equal(restored.hotelStaff.id, hotelStaff.id);
    assert.equal(await count(), 1);
  } finally {
    await account.destroy({ force: true });
  }
});

test('voucher hotel, limits, cancellation, price recalculation and moving a booking', async () => {
  const { default: Voucher } = await import('../src/modules/vouchers/voucher.model.js');
  const voucher = await Voucher.create({
    code: 'QA' + id, hotelId: dalat, discountType: 'PERCENT', discountValue: 10, usageLimit: 1,
    appliesTo: 'ROOM', isActive: true
  });
  const body = bookingBody('2086-07-01', '2086-07-03', { voucherId: voucher.id, extraAmount: 10000 });
  const saigonRoom = (await api('/rooms/booking?hotelId=' + saigon, staff)).items.find(r => r.status === 'AVAILABLE');
  await api('/bookings', staff, { ...body, roomId: saigonRoom.id }, 400);
  const booking = await api('/bookings', staff, body, 201);
  assert.equal(Number(booking.totalPrice), Math.round(Number(room.type.pricePerNight) * 1.8) + 10000);
  const next = bookingBody('2086-07-07', '2086-07-09', { voucherId: voucher.id });
  await api('/bookings', staff, next, 400);
  await edit(booking, { status: 'CANCELLED' });
  const again = await api('/bookings', staff, next, 201);
  const changed = await edit(again, { roomId: saigonRoom.id, voucherId: null, checkoutDate: '2086-07-10' });
  assert.equal(Number(changed.totalPrice), 3 * Number(saigonRoom.type.pricePerNight));
  await edit(again, { status: 'CANCELLED' });
});

test('fees, cross-hotel restrictions, inventory changes and cancellation', async () => {
  const booking = await api('/bookings', staff, bookingBody('2087-08-01', '2087-08-03', { extraAmount: 35000 }), 201);
  const catalog = await api('/hotel-items?hotelId=' + dalat, staff);
  const product = catalog.items.find(item => item.isActive && item.supplyItem.itemType === 'PRODUCT');
  assert.ok(product);
  const stock = async () => (await api('/inventories?hotelId=' + dalat, admin)).items
    .find(row => row.hotelId === dalat && row.supplyItemId === product.supplyItemId);
  const initial = Number((await stock()).quantity);
  const item = { bookingId: booking.id, hotelItemId: product.id, supplyItemId: product.supplyItemId, quantity: 1 };
  await api('/booking-charges', single, item, 404);
  await api('/booking-charges', customer, item, 403);
  const batch = { bookingId: booking.id, items: [item, { ...item, quantity: initial + 1 }] };
  await api('/booking-charges/batch', single, batch, 404);
  await api('/booking-charges/batch', staff, batch, 422);
  assert.equal(Number((await stock()).quantity), initial);
  assert.equal(Number((await api('/bookings/' + booking.id, staff)).extraAmount), 35000);
  const created = await api('/booking-charges', staff, item, 201);
  assert.equal(Number((await stock()).quantity), initial - 1);
  const chargeUrl = '/booking-charges/' + created.charge.id;
  await api(chargeUrl, staff, { quantity: 2 }, 200, 'PUT');
  assert.equal(Number((await stock()).quantity), initial - 2);
  const updated = await api('/bookings/' + booking.id, staff);
  assert.equal(Number(updated.extraAmount), 35000 + 2 * Number(product.sellPrice));
  await api(chargeUrl, staff, undefined, 200, 'DELETE');
  assert.equal(Number((await stock()).quantity), initial);
  await api(chargeUrl + '/restore', staff, {});
  await api(chargeUrl + '/restore', staff, {}, 400);
  const added = await api('/booking-charges/batch', staff, { ...batch, items: [item, item] }, 201);
  assert.equal(added.charges.length, 2);
  assert.equal(Number(added.booking.extraAmount), 35000 + 4 * Number(product.sellPrice));
  assert.equal(Number((await stock()).quantity), initial - 4);
  await edit(booking, { status: 'CANCELLED' });
  assert.equal(Number((await stock()).quantity), initial);
});

test('booking collision, adjacent dates, locked room and net cancellation after split tender', async () => {
  const body = bookingBody('2088-04-04', '2088-04-06', { extraAmount: 25000 });
  await api('/bookings', single, body, 404);
  await api('/bookings', staff, { ...body, roomId: locked.id }, 400);
  const results = await Promise.all([1,2].map(() => api('/bookings', staff, body, 0)));
  assert.deepEqual(results.sort(), [201, 409]);
  const rows = await api('/bookings?roomId=' + room.id + '&limit=100', staff);
  const booking = rows.items.find(b => b.checkinDate.startsWith('2088-04-04') && b.status !== 'CANCELLED');
  assert.equal(Number(booking.totalPrice), Number(booking.pricePerNight) * 2 + 25000);
  const adjacent = await api('/bookings', staff, bookingBody('2088-04-06', '2088-04-07'), 201);
  await edit(adjacent, { checkinDate: '2088-04-05' }, 409);
  await edit(adjacent, { status: 'CANCELLED' });
  await api('/payments', single, pay(booking.id, 1000), 404);
  await api('/payments', customer, pay(booking.id, 1000), 403);
  await api('/payments', staff, pay(booking.id, 150000), 201);
  const transfer = pay(booking.id, 50000, { method: 'BANK_TRANSFER', gatewayTransactionId: id });
  await api('/payments', staff, { ...transfer, gatewayTransactionId: '  ' }, 400);
  const transfers = await Promise.all([id, ' ' + id.toUpperCase()].map(gatewayTransactionId =>
    api('/payments', staff, { ...transfer, gatewayTransactionId }, 0)
  ));
  assert.deepEqual(transfers.sort(), [201, 409]);
  await api('/payments', staff, pay(booking.id, 30000, { type: 'REFUND' }), 201);
  await api('/payments', staff, pay(booking.id, 180000, { type: 'REFUND' }), 400);
  const paid = await api('/payment-vnpay/status/' + booking.id, staff);
  assert.equal(paid.totalPaid, 170000);
  assert.equal(paid.totalPrice, Number(booking.totalPrice));
  await edit(booking, { status: 'CHECKED_OUT' }, 400);
  await edit(booking, { status: 'CANCELLED' }, 200, customer);
  await edit(booking, { status: 'CANCELLED' });
  const afterCancel = await api('/payment-vnpay/status/' + booking.id, admin);
  assert.equal(afterCancel.totalPaid, 0);
  assert.equal(afterCancel.remaining, 0);
  assert.equal(afterCancel.paymentStatus, 'UNPAID');
  await api(link, staff, { bookingId: booking.id, amount: 50000 }, 400);
});

test('VNPay deposit, failed attempt, signed Return, duplicate IPN, concurrent cash and checkout', async () => {
  const booking = await api('/bookings', customer, bookingBody('2089-05-01', '2089-05-03'), 201);
  const data = { bookingId: booking.id, amount: 100000 };
  await api(link, null, data, 401);
  await api(link, other, data, 404);
  await api(link, single, data, 404);
  await api(link, admin, { ...data, amount: Number(booking.totalPrice) + 1 }, 400);
  const cancelled = signedCallback((await api(link, customer, data)).paymentUrl, false);
  const failure = await api('/payment-vnpay/vnpay-return?' + cancelled, null, undefined, 302);
  assert.equal(failure.searchParams.get('status'), 'failed');
  const result = await api(link, staff, data);
  const callback = signedCallback(result.paymentUrl);
  const back = await api('/payment-vnpay/vnpay-return?' + callback, null, undefined, 302);
  assert.equal(back.searchParams.get('status'), 'success');
  const duplicate = await api('/payment-vnpay/vnpay-ipn?' + callback);
  assert.equal(duplicate.RspCode, '02');
  const detail = await api('/bookings/' + booking.id, staff);
  assert.equal(detail.status, 'CONFIRMED');
  assert.equal(detail.paymentSummary.totalPaid, data.amount);
  await edit(booking, { status: 'CHECKED_IN' });
  const cash = pay(booking.id, detail.paymentSummary.remaining);
  const results = await Promise.all([1,2].map(() => api('/payments', staff, cash, 0)));
  assert.deepEqual(results.sort(), [201, 400]);
  await edit(booking, { status: 'CHECKED_OUT' });
  assert.equal((await api('/payment-vnpay/status/' + booking.id, customer)).remaining, 0);
  const review = { bookingId: booking.id, rating: 5, comment: 'QA' };
  await api('/reviews', other, review, 403);
  const created = await api('/reviews', customer, review, 201);
  await api('/reviews/' + created.review.id, other, { rating: 3 }, 404, 'PUT');
  await api('/reviews/' + created.review.id, customer, { rating: 4 }, 200, 'PUT');
  const mine = await api('/reviews?bookingId=' + booking.id, customer);
  assert.equal(mine.items[0].rating, 4);
  assert.equal(mine.items[0].user.password, undefined);
});
