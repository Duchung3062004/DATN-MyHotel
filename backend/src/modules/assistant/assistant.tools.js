import { Op } from 'sequelize';
import Hotel from '../hotels/hotel.model.js';
import Room from '../rooms/room.model.js';
import RoomType from '../room-types/room-type.model.js';
import Booking from '../bookings/booking.model.js';
import Payment from '../payments/payment.model.js';

export class ToolInputError extends Error {}

const stringProperty = description => ({ type: 'STRING', description });
const dateProperties = {
  checkinDate: stringProperty('Ngày nhận phòng YYYY-MM-DD. Cần cả ngày nhận và trả để kiểm tra phòng trống.'),
  checkoutDate: stringProperty('Ngày trả phòng YYYY-MM-DD, sau ngày nhận phòng.')
};

// Đây là "menu công cụ" gửi cho Gemini; model chỉ chọn tên và tham số.
export const TOOL_DECLARATIONS = [
  {
    name: 'list_hotels', description: 'Đọc danh sách khách sạn, địa chỉ, liên hệ và bãi đỗ xe từ database.',
    parameters: { type: 'OBJECT', properties: { search: stringProperty('Tên khách sạn hoặc địa chỉ cần tìm; có thể bỏ trống.') } }
  },
  {
    name: 'search_rooms', description: 'Tìm phòng và giá thật theo khách sạn, sức chứa, ngân sách, tiện nghi. Khi có đủ ngày, loại phòng có booking trùng lịch.',
    parameters: { type: 'OBJECT', properties: {
      hotelId: stringProperty('UUID khách sạn lấy từ list_hotels.'),
      hotelName: stringProperty('Tên khách sạn hoặc địa điểm, ví dụ Hà Nội.'),
      roomType: stringProperty('Tên loại phòng, ví dụ Deluxe.'),
      guests: { type: 'INTEGER', description: 'Số người cần ở, tối thiểu 1.' },
      maxPricePerNight: { type: 'NUMBER', description: 'Ngân sách tối đa mỗi đêm, VND.' },
      hasBalcony: { type: 'BOOLEAN', description: 'Có cần ban công không.' },
      hasParking: { type: 'BOOLEAN', description: 'Khách sạn có bãi đỗ xe không.' },
      ...dateProperties
    } }
  },
  {
    name: 'get_room_details', description: 'Đọc thông tin một phòng cụ thể và kiểm tra lịch trống nếu khách đã cung cấp ngày.',
    parameters: { type: 'OBJECT', properties: { roomId: stringProperty('UUID phòng lấy từ search_rooms.'), ...dateProperties }, required: ['roomId'] }
  },
  {
    name: 'get_booking_guide', description: 'Đọc hướng dẫn đặt phòng, thanh toán và đăng nhập đang được website hỗ trợ.',
    parameters: { type: 'OBJECT', properties: {} }
  },
  {
    name: 'get_my_bookings', description: 'Tra cứu tối đa 5 booking của chính khách đang đăng nhập, bao gồm số tiền đã trả/còn lại. Không nhận userId từ model.',
    parameters: { type: 'OBJECT', properties: {} }
  }
];

const hotelAttributes = ['id', 'name', 'address', 'phone', 'email', 'hasParking'];
const roomAttributes = ['id', 'number', 'floor', 'capacity', 'bedSingle', 'bedDouble', 'hasBalcony', 'status'];
const typeAttributes = ['id', 'name', 'description', 'pricePerNight'];
const activeBookingStatuses = ['PENDING', 'CONFIRMED', 'CHECKED_IN'];

function optionalText(value, label) {
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || value.length > 120) throw new ToolInputError(`${label} phải là văn bản tối đa 120 ký tự.`);
  return value.trim() || undefined;
}
function uuid(value, label) {
  const text = optionalText(value, label);
  if (text && !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(text)) {
    throw new ToolInputError(`${label} không hợp lệ. Hãy lấy ID từ kết quả tra cứu trước đó.`);
  }
  return text;
}
function optionalBoolean(value, label) {
  if (value !== undefined && typeof value !== 'boolean') throw new ToolInputError(`${label} phải là true/false.`);
  return value;
}

export function validateRoomFilters(args = {}) {
  const guests = args.guests;
  const price = args.maxPricePerNight;
  if (guests !== undefined && (!Number.isInteger(guests) || guests < 1 || guests > 30)) throw new ToolInputError('Số khách phải từ 1 đến 30.');
  if (price !== undefined && (typeof price !== 'number' || !Number.isFinite(price) || price < 0 || price > 1000000000)) throw new ToolInputError('Ngân sách VND không hợp lệ.');
  const dates = [args.checkinDate, args.checkoutDate];
  if (dates.some(value => value !== undefined)) {
    for (const day of dates) {
      if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day)
        || !Number.isFinite(Date.parse(day)) || new Date(day).toISOString().slice(0, 10) !== day) {
        throw new ToolInputError('Cần đủ ngày nhận/trả phòng hợp lệ theo YYYY-MM-DD.');
      }
    }
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
    if (dates[0] < today || dates[1] <= dates[0]) throw new ToolInputError('Ngày nhận không ở quá khứ và ngày trả phải sau ngày nhận.');
    if ((Date.parse(dates[1]) - Date.parse(dates[0])) / 86400000 > 90) throw new ToolInputError('Mỗi lần tra cứu hỗ trợ tối đa 90 đêm.');
  }
  return {
    hotelId: uuid(args.hotelId, 'ID khách sạn'), hotelName: optionalText(args.hotelName, 'Tên khách sạn'),
    roomType: optionalText(args.roomType, 'Loại phòng'), guests, maxPricePerNight: price,
    hasBalcony: optionalBoolean(args.hasBalcony, 'Ban công'), hasParking: optionalBoolean(args.hasParking, 'Bãi đỗ xe'),
    checkinDate: dates[0], checkoutDate: dates[1]
  };
}

export function buildRoomQuery(filters, roomId) {
  const where = { status: 'AVAILABLE' };
  if (roomId) where.id = roomId;
  if (filters.hotelId) where.hotelId = filters.hotelId;
  if (filters.guests !== undefined) where.capacity = { [Op.gte]: filters.guests };
  if (filters.hasBalcony !== undefined) where.hasBalcony = filters.hasBalcony;
  const hotelWhere = {};
  if (filters.hotelName) hotelWhere[Op.or] = [
    { name: { [Op.like]: `%${filters.hotelName}%` } }, { address: { [Op.like]: `%${filters.hotelName}%` } }
  ];
  if (filters.hasParking !== undefined) hotelWhere.hasParking = filters.hasParking;
  const typeWhere = {};
  if (filters.roomType) typeWhere.name = { [Op.like]: `%${filters.roomType}%` };
  if (filters.maxPricePerNight !== undefined) typeWhere.pricePerNight = { [Op.lte]: filters.maxPricePerNight };
  const include = [
    { model: Hotel, as: 'hotel', attributes: hotelAttributes, where: hotelWhere, required: true },
    { model: RoomType, as: 'type', attributes: typeAttributes, where: typeWhere, required: true }
  ];
  if (filters.checkinDate && filters.checkoutDate) {
    // Hai lịch trùng nhau khi: nhận cũ < trả mới VÀ trả cũ > nhận mới.
    include.push({
      model: Booking, as: 'bookings', attributes: [], required: false,
      where: {
        status: { [Op.in]: activeBookingStatuses },
        checkinDate: { [Op.lt]: new Date(`${filters.checkoutDate}T00:00:00+07:00`) },
        checkoutDate: { [Op.gt]: new Date(`${filters.checkinDate}T00:00:00+07:00`) }
      }
    });
    where['$bookings.id$'] = { [Op.is]: null };
  }
  return { where, include, attributes: roomAttributes, limit: 9, subQuery: false,
    order: [[{ model: RoomType, as: 'type' }, 'pricePerNight', 'ASC'], ['number', 'ASC']] };
}

function roomData(room, filters) {
  const nights = filters.checkinDate ? (Date.parse(filters.checkoutDate) - Date.parse(filters.checkinDate)) / 86400000 : null;
  const pricePerNight = Number(room.type.pricePerNight);
  return {
    id: room.id, number: room.number, floor: room.floor, capacity: room.capacity,
    bedSingle: room.bedSingle, bedDouble: room.bedDouble, hasBalcony: room.hasBalcony,
    hotel: room.hotel.toJSON(), type: room.type.name, description: String(room.type.description || '').slice(0, 1500),
    pricePerNight, nights, estimatedRoomTotal: nights === null ? null : pricePerNight * nights,
    url: `/rooms/${room.id}`
  };
}

async function searchRooms(args, roomId) {
  const filters = validateRoomFilters(args);
  const rows = await Room.findAll(buildRoomQuery(filters, roomId));
  const rooms = rows.slice(0, 8).map(room => roomData(room, filters));
  return {
    data: {
      rooms, hasMore: rows.length > 8, availabilityChecked: Boolean(filters.checkinDate),
      checkinDate: filters.checkinDate, checkoutDate: filters.checkoutDate,
      note: filters.checkinDate ? 'Lịch trống tại thời điểm tra cứu; không giữ phòng. Tổng ước tính chưa trừ voucher/chưa cộng dịch vụ.'
        : 'Đây là danh mục và giá phòng. Cần ngày nhận/trả để xác nhận phòng trống.'
    },
    sources: rooms.map(room => ({ type: 'room', id: room.id, title: `Phòng ${room.number} · ${room.type}`,
      subtitle: room.hotel.name, pricePerNight: room.pricePerNight, url: room.url }))
  };
}

async function listHotels(args) {
  const search = optionalText(args.search, 'Từ khóa');
  const where = search ? { [Op.or]: [
    { name: { [Op.like]: `%${search}%` } }, { address: { [Op.like]: `%${search}%` } }
  ] } : {};
  const hotels = await Hotel.findAll({ attributes: hotelAttributes, where, limit: 10, order: [['name', 'ASC']] });
  return { data: { hotels: hotels.map(hotel => hotel.toJSON()), limit: 10 },
    sources: hotels.map(hotel => ({ type: 'hotel', id: hotel.id, title: hotel.name, subtitle: hotel.address, url: `/hotels/${hotel.id}` })) };
}

async function getMyBookings(context) {
  if (!context.userId) return { data: { requiresLogin: true, message: 'Cần đăng nhập để xem booking của bạn.', url: '/auth/login' }, sources: [] };
  const bookings = await Booking.findAll({
    // ID được backend lấy từ JWT đã xác minh, không lấy từ args do Gemini gửi.
    where: { customerId: context.userId },
    attributes: ['id', 'checkinDate', 'checkoutDate', 'status', 'paymentStatus', 'totalPrice'],
    include: [
      { model: Room, as: 'room', attributes: ['number'], include: [{ model: Hotel, as: 'hotel', attributes: ['name'] }] },
      { model: Payment, as: 'payments', attributes: ['amount', 'status', 'type'] }
    ], limit: 5, order: [['createdAt', 'DESC']]
  });
  const items = bookings.map(booking => {
    const totalPaid = booking.payments.reduce((sum, payment) => payment.status !== 'SUCCESS' ? sum
      : sum + Number(payment.amount) * (payment.type === 'REFUND' ? -1 : 1), 0);
    return { id: booking.id, checkinDate: booking.checkinDate, checkoutDate: booking.checkoutDate,
      status: booking.status, paymentStatus: booking.paymentStatus, totalPrice: Number(booking.totalPrice),
      totalPaid, remaining: Math.max(0, Number(booking.totalPrice) - totalPaid),
      roomNumber: booking.room?.number, hotelName: booking.room?.hotel?.name, url: `/bookings/${booking.id}` };
  });
  return { data: { bookings: items, limit: 5 }, sources: items.map(item => ({ type: 'booking', id: item.id,
    title: `Booking phòng ${item.roomNumber}`, subtitle: item.hotelName, url: item.url })) };
}

export async function executeTool(name, args = {}, context = {}) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) throw new ToolInputError('Tham số công cụ không hợp lệ.');
  switch (name) {
    case 'list_hotels': return listHotels(args);
    case 'search_rooms': return searchRooms(args);
    case 'get_room_details': {
      const roomId = uuid(args.roomId, 'ID phòng');
      if (!roomId) throw new ToolInputError('Cần ID phòng.');
      return searchRooms(args, roomId);
    }
    case 'get_my_bookings': return getMyBookings(context);
    case 'get_booking_guide': return {
      data: {
        steps: ['Xem phòng và chọn ngày nhận/trả.', 'Đăng nhập hoặc đăng ký tài khoản khách hàng.',
          'Tạo booking, kiểm tra giá và voucher trên giao diện.', 'Chọn đặt cọc 50% hoặc thanh toán toàn bộ qua VNPAY.'],
        paymentOptions: ['Đặt cọc 50%', 'Thanh toán toàn bộ', 'Thanh toán phần còn lại từ booking'],
        paymentEnvironment: process.env.VNP_URL?.includes('sandbox') ? 'VNPAY Sandbox (giao dịch thử nghiệm)' : 'Theo cấu hình VNPAY của website',
        loginOptions: ['Email và mật khẩu', 'Google'],
        unknownPolicies: 'Chưa có dữ liệu chính sách hoàn/hủy, giờ nhận/trả tiêu chuẩn, bữa sáng hoặc phụ phí trong nguồn này; liên hệ khách sạn để xác nhận.',
        url: '/rooms'
      }, sources: []
    };
    default: throw new ToolInputError('Công cụ không được hỗ trợ.');
  }
}
