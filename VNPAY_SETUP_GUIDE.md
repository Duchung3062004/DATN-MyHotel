# 🏦 VNPay Integration Guide — Node.js + React

> **Guide tái sử dụng** để setup luồng thanh toán VNPay cho project mới.
> Stack: **ReactJS** • **Node.js + Express (ES Module)** • **MySQL/Sequelize**
> Đã bao gồm tất cả lỗi thường gặp + cách fix (đúc kết từ quá trình debug thực tế).

---

## 📑 Mục lục

1. [Đăng ký Sandbox](#1-đăng-ký-sandbox)
2. [Những điều PHẢI nhớ (đọc trước khi code)](#2-những-điều-phải-nhớ)
3. [Cấu hình `.env`](#3-cấu-hình-env)
4. [Backend — Utils](#4-backend--utilsvnpayjs)
5. [Backend — Controller & Routes](#5-backend--controller--routes)
6. [Database schema](#6-database-schema)
7. [Frontend](#7-frontend)
8. [Thẻ test](#8-thẻ-test-sandbox)
9. [Bảng mã lỗi VNPay](#9-bảng-mã-lỗi-vnpay)
10. [Troubleshooting — Lỗi thường gặp](#10-troubleshooting)
11. [Checklist](#11-checklist-hoàn-thành)

---

## 1. Đăng ký Sandbox

1. Truy cập: **https://sandbox.vnpayment.vn/devreg/**
2. Điền form (Sandbox **không** validate domain — điền gì cũng được):
   - Tên website / URL: bất kỳ (vd `oceanmind.id.vn`)
   - Email: **dùng email thật** để nhận credentials
3. VNPay gửi email chứa 3 thông tin quan trọng:
   - `vnp_TmnCode` (Terminal ID / Mã website) — vd `RE5QGUA4`
   - `vnp_HashSecret` (Secret Key) — vd `R5H78OHVR1DQH9J04X1JAF2VPR61RJ6U`
   - `vnp_Url` = `https://sandbox.vnpayment.vn/paymentv2/vpcpay.html`
4. Dashboard quản lý giao dịch: **https://sandbox.vnpayment.vn/merchantv2/**

> 💡 **1 tài khoản Sandbox dùng được cho nhiều project demo.** VNPay xác thực bằng `tmn_code` + `hash_secret`, không phải domain.

---

## 2. Những điều PHẢI nhớ

> ⚠️ Đây là 5 lỗi khiến VNPay báo **"Website này chưa được phê duyệt"** hoặc **sai checksum**. Nắm kỹ trước khi code để không mất thời gian debug.

| # | Quy tắc | Hậu quả nếu sai |
|---|---------|-----------------|
| 1 | **Ký checksum bằng `qs.stringify({ encode: false })`**, KHÔNG dùng `URLSearchParams` | Sai HMAC → lỗi code `71` |
| 2 | `vnp_ReturnUrl` phải trỏ về **Frontend**, không phải API backend | User không thấy trang kết quả |
| 3 | `vnp_TxnRef` chỉ chứa `[a-zA-Z0-9_]` — **loại bỏ dấu `-` của UUID** | VNPay từ chối giao dịch |
| 4 | `vnp_ExpireDate` là **bắt buộc** ở API v2.1.0 | Giao dịch bị reject |
| 5 | `vnp_IpAddr` **không được là `127.0.0.1`** khi dev local | Lỗi code `71` |
| 6 | Số tiền phải **× 100** trước khi gửi (khử phần thập phân) | Sai số tiền |
| 7 | `vnp_OrderInfo` chỉ dùng **tiếng Việt KHÔNG dấu**, không ký tự đặc biệt | Sai checksum |

---

## 3. Cấu hình `.env`

```env
# ============ VNPAY SANDBOX ============
VNP_TMN_CODE=RE5QGUA4
VNP_HASH_SECRET=R5H78OHVR1DQH9J04X1JAF2VPR61RJ6U
VNP_URL=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html

# ✅ Return URL trỏ về FRONTEND (không phải /api backend)
VNP_RETURN_URL=http://localhost:5177/payment/return

# IPN (server-to-server) — cần URL public (ngrok) nếu muốn test thật
VNP_IPN_URL=http://localhost:3000/api/payment/vnpay-ipn

# URL Frontend để redirect kết quả
CLIENT_URL=http://localhost:5177

# ============ SERVER ============
PORT=3000
```

> 🔒 Thêm `.env` vào `.gitignore`. Không commit `tmn_code` / `hash_secret`.

**Cài package:**
```bash
npm install qs moment
# crypto là built-in của Node, không cần cài
```

---

## 4. Backend — `utils/vnpay.js`

> ⭐ File core. Phần **ký checksum bằng `qs`** là điểm mấu chốt để không bị lỗi 71.

```javascript
// utils/vnpay.js
import crypto from 'crypto';
import moment from 'moment';
import qs from 'qs';

// Sort object theo alphabet — BẮT BUỘC trước khi ký
function sortObject(obj) {
  const sorted = {};
  Object.keys(obj).sort().forEach((key) => {
    sorted[key] = obj[key];
  });
  return sorted;
}

// Tạo chữ ký HMAC-SHA512
function createHmacSHA512(secret, data) {
  return crypto.createHmac('sha512', secret)
    .update(Buffer.from(data, 'utf-8'))
    .digest('hex');
}

// ============================================
// TẠO URL THANH TOÁN
// ============================================
function createVNPayURL({
  amount,
  orderId,
  orderInfo,
  clientIp,
  locale = 'vn',
  bankCode = '',
}) {
  const tmnCode = process.env.VNP_TMN_CODE;
  const secretKey = process.env.VNP_HASH_SECRET;
  const vnpUrl = process.env.VNP_URL;
  const returnUrl = process.env.VNP_RETURN_URL;

  const createDate = moment().format('YYYYMMDDHHmmss');
  const expireDate = moment().add(15, 'minutes').format('YYYYMMDDHHmmss');

  // ✅ FIX #3: loại bỏ dấu '-' của UUID
  const cleanOrderId = String(orderId).replace(/-/g, '');
  const txnRef = `${cleanOrderId}_${createDate}`;

  let vnpParams = {
    vnp_Version: '2.1.0',
    vnp_Command: 'pay',
    vnp_TmnCode: tmnCode,
    vnp_Locale: locale,
    vnp_CurrCode: 'VND',
    vnp_TxnRef: txnRef,
    vnp_OrderInfo: orderInfo,       // ✅ FIX #7: tiếng Việt KHÔNG dấu
    vnp_OrderType: 'other',
    vnp_Amount: amount * 100,       // ✅ FIX #6: × 100
    vnp_ReturnUrl: returnUrl,
    vnp_IpAddr: clientIp,
    vnp_CreateDate: createDate,
    vnp_ExpireDate: expireDate,     // ✅ FIX #4: bắt buộc v2.1.0
  };

  if (bankCode) vnpParams.vnp_BankCode = bankCode;

  vnpParams = sortObject(vnpParams);

  // ✅ FIX #1: ký bằng qs.stringify({ encode: false }) — KHÔNG dùng URLSearchParams
  const signData = qs.stringify(vnpParams, { encode: false });
  const secureHash = createHmacSHA512(secretKey, signData);
  vnpParams.vnp_SecureHash = secureHash;

  return {
    paymentUrl: `${vnpUrl}?${qs.stringify(vnpParams, { encode: false })}`,
    txnRef,
  };
}

// ============================================
// XÁC MINH CHỮ KÝ KHI VNPAY CALLBACK
// ============================================
function verifyVNPayReturn(query) {
  const secretKey = process.env.VNP_HASH_SECRET;
  const { vnp_SecureHash, vnp_SecureHashType, ...params } = query;

  // ✅ FIX #1: dùng qs.stringify để verify khớp cách ký
  const signData = qs.stringify(sortObject(params), { encode: false });
  const checkHash = createHmacSHA512(secretKey, signData);

  return String(vnp_SecureHash || '').toLowerCase() === checkHash.toLowerCase();
}

export { createVNPayURL, verifyVNPayReturn };
```

---

## 5. Backend — Controller & Routes

### `utils/ip.js` — Xử lý IP (FIX #5)

```javascript
// utils/ip.js
export function extractClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    const ip = forwarded.split(',')[0].trim().replace('::ffff:', '');
    if (ip && ip !== '127.0.0.1' && ip !== '::1') return ip;
  }

  const raw = (
    req.connection?.remoteAddress ||
    req.socket?.remoteAddress ||
    req.ip ||
    '127.0.0.1'
  ).replace('::ffff:', '').replace('::1', '127.0.0.1');

  // ✅ FIX #5: VNPay từ chối 127.0.0.1 (lỗi 71) → fallback IP public
  if (raw === '127.0.0.1' || raw === 'localhost') {
    return '1.1.1.1';
  }
  return raw;
}
```

### `routes/payment.js`

```javascript
import express from 'express';
import vnpayController from './vnpay.controller.js';

const router = express.Router();

router.post('/create-payment-url', vnpayController.createPaymentUrl);
router.get('/vnpay-return', vnpayController.handleVNPayReturn);
router.post('/vnpay-ipn', vnpayController.handleVNPayIpn);
router.get('/status/:bookingId', vnpayController.getPaymentStatus);

export default router;
```

### `vnpay.controller.js` (rút gọn — bản đầy đủ xem code project)

```javascript
import { createVNPayURL, verifyVNPayReturn } from '../utils/vnpay.js';
import { extractClientIp } from '../utils/ip.js';
// import db/sequelize theo project

class VNPayController {
  // POST /create-payment-url
  async createPaymentUrl(req, res) {
    const { bookingId, amount } = req.body;
    const amt = Number(amount);
    if (!bookingId || !amt || amt <= 0) {
      return res.status(400).json({ success: false, message: 'Thiếu/sai bookingId hoặc amount' });
    }

    const clientIp = extractClientIp(req);
    try {
      const { paymentUrl, txnRef } = createVNPayURL({
        amount: Math.floor(amt),
        orderId: bookingId,
        orderInfo: `Thanh toan dat phong ${bookingId}`, // KHÔNG dấu
        clientIp,
      });

      // Lưu txnRef vào DB để đối chiếu callback
      await db.query(
        `UPDATE bookings SET vnp_txn_ref = ?, payment_status = 'pending' WHERE id = ?`,
        [txnRef, bookingId]
      );

      return res.json({ success: true, paymentUrl });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // GET /vnpay-return — VNPay redirect user về đây → xử lý & redirect sang FE
  async handleVNPayReturn(req, res) {
    const query = req.query;
    if (!verifyVNPayReturn(query)) {
      return res.redirect(`${process.env.CLIENT_URL}/payment/return?status=error&message=invalid_signature`);
    }

    const rc = query.vnp_ResponseCode;
    const txnRef = query.vnp_TxnRef;
    const amount = parseInt(query.vnp_Amount) / 100;

    if (rc === '00') {
      await db.query(
        `UPDATE bookings SET payment_status='paid', payment_time=NOW(), vnp_transaction_id=? WHERE vnp_txn_ref=?`,
        [query.vnp_TransactionNo, txnRef]
      );
    }

    const params = new URLSearchParams({
      status: rc === '00' ? 'success' : 'failed',
      responseCode: rc, txnRef, amount,
      orderInfo: query.vnp_OrderInfo || '',
    });
    return res.redirect(`${process.env.CLIENT_URL}/payment/return?${params.toString()}`);
  }

  // POST /vnpay-ipn — server-to-server (chạy ngầm)
  async handleVNPayIpn(req, res) {
    const query = req.query;
    if (!verifyVNPayReturn(query)) return res.json({ RspCode: '97', Message: 'Invalid signature' });

    const rc = query.vnp_ResponseCode;
    const txnRef = query.vnp_TxnRef;
    try {
      const [rows] = await db.query('SELECT * FROM bookings WHERE vnp_txn_ref = ?', [txnRef]);
      if (!rows?.length) return res.json({ RspCode: '01', Message: 'Order not found' });
      if (rows[0].payment_status === 'paid') return res.json({ RspCode: '02', Message: 'Order already confirmed' });

      if (rc === '00') {
        await db.query(`UPDATE bookings SET payment_status='paid', payment_time=NOW() WHERE vnp_txn_ref=?`, [txnRef]);
      }
      return res.json({ RspCode: '00', Message: 'Confirm success' });
    } catch (err) {
      return res.json({ RspCode: '99', Message: err.message });
    }
  }

  // GET /status/:bookingId
  async getPaymentStatus(req, res) {
    const [rows] = await db.query(
      'SELECT payment_status, payment_time, vnp_txn_ref FROM bookings WHERE id = ?',
      [req.params.bookingId]
    );
    if (!rows?.length) return res.status(404).json({ success: false, message: 'Booking not found' });
    return res.json({ success: true, data: rows[0] });
  }
}

export default new VNPayController();
```

### Đăng ký route + load dotenv

```javascript
// app.js — dòng ĐẦU TIÊN
import 'dotenv/config';
import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());

import paymentRoutes from './routes/payment.js';
app.use('/api/payment', paymentRoutes);

app.listen(process.env.PORT || 3000);
```

> ⚠️ `package.json` phải có `"type": "module"` khi dùng `import/export`.

---

## 6. Database schema

```sql
ALTER TABLE bookings
  ADD COLUMN payment_status ENUM('pending','paid','failed','cancelled') NOT NULL DEFAULT 'pending',
  ADD COLUMN payment_method VARCHAR(50) NULL,
  ADD COLUMN vnp_txn_ref VARCHAR(100) NULL,
  ADD COLUMN vnp_transaction_id VARCHAR(100) NULL,
  ADD COLUMN payment_time DATETIME NULL,
  ADD COLUMN payment_amount DECIMAL(15,0) NULL;

ALTER TABLE bookings
  ADD UNIQUE INDEX idx_vnp_txn_ref (vnp_txn_ref);
```

---

## 7. Frontend

### `services/paymentService.js`

```javascript
import apiClient from '@utils/http';
import { API_BASE_URL } from '@constants';

export const paymentService = {
  createPaymentUrl: async (bookingId, amount) => {
    const res = await apiClient.post(`${API_BASE_URL}/payment/create-payment-url`, { bookingId, amount });
    return res.data; // { success, paymentUrl }
  },
  getPaymentStatus: async (bookingId) => {
    const res = await apiClient.get(`${API_BASE_URL}/payment/status/${bookingId}`);
    return res.data;
  },
};
```

### Điều hướng sang trang thanh toán

```javascript
const navigate = useNavigate();

navigate('/payment', {
  state: {
    bookingId: booking.id,
    amount: booking.total_price,   // VND nguyên, KHÔNG × 100
    roomName: booking.room_name,
    checkIn: booking.check_in_date,
    checkOut: booking.check_out_date,
  },
});
```

### Redirect sang VNPay (quan trọng)

```javascript
const result = await paymentService.createPaymentUrl(bookingId, amount);
if (result.success && result.paymentUrl) {
  // ✅ Dùng window.location.href — KHÔNG dùng navigate() vì đây là URL external
  window.location.href = result.paymentUrl;
}
```

### Routes

```javascript
<Route path="/payment"        element={<PaymentPage />} />
<Route path="/payment/return" element={<PaymentReturn />} />
```

### Trang `/payment/return` — đọc params

VNPay/backend redirect về kèm query. Đọc bằng `useSearchParams()`:
- `status` = `success` | `failed` | `error`
- `responseCode`, `txnRef`, `amount`, `orderInfo`

> 💡 `bookingId` lấy lại từ `txnRef` bằng cách tách phần trước dấu `_`:
> `const bookingId = txnRef.split('_')[0];`

---

## 8. Thẻ test Sandbox

| Ngân hàng | Số thẻ | Tên chủ thẻ | Ngày PH | OTP |
|-----------|--------|-------------|---------|-----|
| **NCB** | `9704198526191432198` | NGUYEN VAN A | `07/15` | `123456` |
| AGRIBANK | `9704195798459170488` | NGUYEN VAN A | `07/15` | `123456` |
| SCB | `9704229935730747` | NGUYEN VAN A | `07/15` | `123456` |
| SHB | `9704300694788269` | NGUYEN VAN A | `07/15` | `123456` |

**Kịch bản test:**
- Thành công → thẻ NCB + OTP `123456`
- Hủy → nhấn "Hủy" trên trang VNPay → code `24`
- Timeout → chờ > 15 phút → code `11`

---

## 9. Bảng mã lỗi VNPay

### `vnp_ResponseCode` (qua IPN & Return URL)

| Mã | Ý nghĩa | Xử lý |
|----|---------|-------|
| `00` | Thành công | Cập nhật `paid` |
| `07` | Trừ tiền OK, nghi ngờ gian lận | Pending, chờ xác minh |
| `09` | Chưa đăng ký Internet Banking | Hướng dẫn user |
| `10` | Xác thực sai > 3 lần | Cho thử lại |
| `11` | Hết hạn thanh toán | Tạo lại giao dịch |
| `12` | Thẻ/tài khoản bị khóa | Báo user |
| `13` | Sai OTP | Cho thử lại |
| `24` | Khách hủy | Không cập nhật DB |
| `51` | Không đủ số dư | Đề nghị thẻ khác |
| `65` | Vượt hạn mức ngày | Báo user |
| `75` | Ngân hàng bảo trì | Thử lại sau |
| `79` | Sai mật khẩu quá số lần | Cho thử lại |
| `97` | **Sai chữ ký** | Kiểm tra `hash_secret` + cách ký |
| `99` | Lỗi khác | Log + liên hệ VNPay |

### Lỗi tạo URL (trang Error.html?code=…)

| Mã | Ý nghĩa | Nguyên nhân thường gặp |
|----|---------|------------------------|
| `71` | Dữ liệu gửi sang không hợp lệ | Sai checksum / IP `127.0.0.1` / thiếu param bắt buộc |

---

## 10. Troubleshooting

### ❌ "Website này chưa được phê duyệt" (code=71)
Nguyên nhân theo thứ tự phổ biến:
1. **Ký sai** — dùng `URLSearchParams` thay vì `qs.stringify({ encode: false })` → **FIX #1**
2. **IP = `127.0.0.1`** → **FIX #5**
3. Thiếu `vnp_ExpireDate` → **FIX #4**
4. `txnRef` chứa dấu `-` → **FIX #3**
5. `tmn_code` sai (còn để placeholder `DEMO1234`)

**Cách debug:** in `paymentUrl` ra console, copy dán thẳng vào browser để cô lập lỗi.

### ❌ Sai checksum khi callback (code 97)
- `hash_secret` có khoảng trắng thừa trong `.env`
- Hàm `verifyVNPayReturn` không dùng cùng cách ký (`qs`) như lúc tạo URL
- Params không được sort trước khi ký

### ❌ Không có giao dịch nào trong Dashboard
→ VNPay reject ở tầng gateway trước khi ghi log. Gần như luôn là **lỗi checksum (FIX #1)**.

### ❌ IPN không nhận được (dev local)
VNPay không gọi được `localhost` từ internet. Giải pháp:
```bash
ngrok http 3000
# Lấy URL: https://abc123.ngrok-free.app
# → VNP_IPN_URL=https://abc123.ngrok-free.app/api/payment/vnpay-ipn
```
> Với đồ án demo: có thể bỏ IPN, chỉ dùng Return URL để cập nhật DB là đủ.

### ❌ Số tiền bị sai
- Gửi sang: `amount * 100`
- Nhận về: `parseInt(vnp_Amount) / 100`

### 🔍 Tra cứu giao dịch
Dashboard → **GD Thanh toán** → search theo "Mã tra cứu" hoặc "Mã GD VNPAY".

---

## 11. Checklist hoàn thành

**Backend**
- [ ] `npm install qs moment`
- [ ] `.env`: `VNP_TMN_CODE`, `VNP_HASH_SECRET`, `VNP_URL`, `VNP_RETURN_URL` (→ frontend), `CLIENT_URL`
- [ ] `utils/vnpay.js` — ký bằng `qs.stringify({ encode: false })`
- [ ] Có `vnp_ExpireDate`
- [ ] `txnRef` loại bỏ dấu `-`
- [ ] `utils/ip.js` — fallback IP khác `127.0.0.1`
- [ ] `orderInfo` không dấu tiếng Việt
- [ ] Route đăng ký + `import 'dotenv/config'` ở đầu `app.js`
- [ ] `.env` trong `.gitignore`

**Database**
- [ ] `ALTER TABLE` thêm cột payment + UNIQUE INDEX `vnp_txn_ref`

**Frontend**
- [ ] `paymentService.js`
- [ ] Redirect bằng `window.location.href` (không phải `navigate()`)
- [ ] Route `/payment` và `/payment/return`
- [ ] Trang return đọc params + lấy lại `bookingId` từ `txnRef.split('_')[0]`

**Test**
- [ ] Thanh toán thành công (thẻ NCB, OTP 123456) → DB `paid`
- [ ] Hủy giao dịch → hiển thị đúng
- [ ] Trang `/payment/return` hiển thị đủ thông tin

---

## 📎 Tài liệu tham khảo
- Docs chính thức: https://sandbox.vnpayment.vn/apis/docs/thanh-toan-pay/pay.html
- Bảng mã lỗi: https://sandbox.vnpayment.vn/apis/docs/bang-ma-loi/
- Dashboard: https://sandbox.vnpayment.vn/merchantv2/

---

> ⭐ **TL;DR — Nếu chỉ nhớ 1 điều:** Ký checksum bằng `qs.stringify(params, { encode: false })`, **KHÔNG BAO GIỜ** dùng `URLSearchParams` để ký. Đây là nguyên nhân #1 của lỗi 71 / sai checksum.
