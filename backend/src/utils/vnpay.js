import crypto from 'crypto';
import moment from 'moment';

// ==========================================
// HÀM SẮP XẾP VÀ KÝ PARAMS (quan trọng!)
// VNPay yêu cầu sort params theo thứ tự alphabet
// ==========================================
function sortObject(obj) {
  const sorted = {};
  const keys = Object.keys(obj).sort();
  keys.forEach((key) => {
    sorted[key] = obj[key];
  });
  return sorted;
}


// ==========================================
// TẠO HMAC-SHA512 SIGNATURE
// ==========================================
function createHmacSHA512(secret, data) {
  return crypto
    .createHmac('sha512', secret)
    .update(Buffer.from(data, 'utf-8'))
    .digest('hex');
}


// ==========================================
// TẠO URL THANH TOÁN VNPAY
// ==========================================
function createVNPayURL(params) {
  const {
    amount,       // Số tiền VND (ví dụ: 500000)
    orderId,      // ID đơn hàng duy nhất
    orderInfo,    // Mô tả đơn hàng
    clientIp,     // IP của người dùng
    locale = 'vn', // Ngôn ngữ: 'vn' hoặc 'en'
    bankCode = '', // Mã ngân hàng (để trống để hiển thị tất cả)
  } = params;

  const tmnCode = process.env.VNP_TMN_CODE;
  const secretKey = process.env.VNP_HASH_SECRET;
  const vnpUrl = process.env.VNP_URL;
  const returnUrl = process.env.VNP_RETURN_URL;

  // Tạo timestamp theo định dạng VNPay: yyyyMMddHHmmss
  const createDate = moment().format('YYYYMMDDHHmmss');

  // vnp_TxnRef phải unique (ghép orderId + timestamp)
  const txnRef = `${orderId}_${createDate}`;

  // VNPay nhận amount * 100 (đơn vị: đồng x100)
  const vnpAmount = amount * 100;

  // Tập hợp tất cả params
  let vnpParams = {
    vnp_Version: '2.1.0',
    vnp_Command: 'pay',
    vnp_TmnCode: tmnCode,
    vnp_Locale: locale,
    vnp_CurrCode: 'VND',
    vnp_TxnRef: txnRef,
    vnp_OrderInfo: orderInfo,
    vnp_OrderType: 'other',
    vnp_Amount: vnpAmount,
    vnp_ReturnUrl: returnUrl,
    vnp_IpAddr: clientIp,
    vnp_CreateDate: createDate,
  };

  // Thêm bankCode nếu có chỉ định
  if (bankCode) vnpParams.vnp_BankCode = bankCode;

  // BƯỚC QUAN TRỌNG: Sort params theo alphabet
  vnpParams = sortObject(vnpParams);

  // Tạo chuỗi query để ký
  const signData = new URLSearchParams(vnpParams).toString();

  // Tạo chữ ký HMAC-SHA512
  const secureHash = createHmacSHA512(secretKey, signData);

  // Thêm chữ ký vào params
  vnpParams['vnp_SecureHash'] = secureHash;

  // Tạo URL cuối cùng
  const paymentUrl = `${vnpUrl}?${new URLSearchParams(vnpParams).toString()}`;
  return { paymentUrl, txnRef };
}


// ==========================================
// XÁC MINH CHỮ KÝ KHI VNPAY CALLBACK
// ==========================================
function verifyVNPayReturn(query) {
  const secretKey = process.env.VNP_HASH_SECRET;

  // Tách secureHash ra khỏi query
  const { vnp_SecureHash, vnp_SecureHashType, ...params } = query;
  if (!vnp_SecureHash) return false;

  // Sort và tạo lại chuỗi ký
  const sortedParams = sortObject(params);
  const signData = new URLSearchParams(sortedParams).toString();
  const checkHash = createHmacSHA512(secretKey, signData);

  // So sánh hash (case-insensitive)
  return String(vnp_SecureHash).toLowerCase() === checkHash.toLowerCase();
}


export { createVNPayURL, verifyVNPayReturn, sortObject };
