import User from '../modules/users/user.model.js';
import Role from '../modules/roles/role.model.js';
import Hotel from '../modules/hotels/hotel.model.js';
import HotelStaff from '../modules/hotel-staff/hotel-staff.model.js';
import RoomType from '../modules/room-types/room-type.model.js';
import Room from '../modules/rooms/room.model.js';
import Booking from '../modules/bookings/booking.model.js';
import Review from '../modules/reviews/review.model.js';
import SupplyItem from '../modules/supply-items/supply-item.model.js';
import Inventory from '../modules/inventories/inventory.model.js';
import InventoryTransaction from '../modules/inventory-transactions/inventory-transaction.model.js';
import ExpenseVoucher from '../modules/expense-vouchers/expense-voucher.model.js';
import HotelItem from '../modules/hotel-items/hotel-item.model.js';
import BookingCharge from '../modules/booking-charges/booking-charge.model.js';
import Voucher from '../modules/vouchers/voucher.model.js';
import Payment from '../modules/payments/payment.model.js';
import VoucherUsage from '../modules/voucher-usages/voucher-usage.model.js';
import RoomImage from '../modules/room-images/room-image.model.js';

// User - Role associations
User.belongsTo(Role, {
  foreignKey: 'role_id',
  as: 'role'
});

Role.hasMany(User, {
  foreignKey: 'role_id',
  as: 'users'
});

// Hotel - HotelStaff associations
HotelStaff.belongsTo(Hotel, {
  foreignKey: 'hotelId',
  as: 'hotel'
});

HotelStaff.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

Hotel.hasMany(HotelStaff, {
  foreignKey: 'hotelId',
  as: 'staff'
});

User.hasMany(HotelStaff, {
  foreignKey: 'userId',
  as: 'hotelStaffPositions'
});

// Hotel - RoomType associations
RoomType.belongsTo(Hotel, {
  foreignKey: 'hotelId',
  as: 'hotel'
});

Hotel.hasMany(RoomType, {
  foreignKey: 'hotelId',
  as: 'roomTypes'
});

// Room - RoomType and Hotel associations
Room.belongsTo(RoomType, {
  foreignKey: 'typeId',
  as: 'type'
});

Room.belongsTo(Hotel, {
  foreignKey: 'hotelId',
  as: 'hotel'
});

RoomType.hasMany(Room, {
  foreignKey: 'typeId',
  as: 'rooms'
});

Hotel.hasMany(Room, {
  foreignKey: 'hotelId',
  as: 'rooms'
});

// Booking associations
Booking.belongsTo(User, {
  foreignKey: 'customerId',
  as: 'customer'
});

Booking.belongsTo(Room, {
  foreignKey: 'roomId',
  as: 'room'
});

Booking.belongsTo(HotelStaff, {
  foreignKey: 'createdByStaffId',
  as: 'createdByStaff'
});

Booking.belongsTo(Voucher, {
  foreignKey: 'voucherId',
  as: 'voucher'
});

User.hasMany(Booking, {
  foreignKey: 'customerId',
  as: 'bookings'
});

Room.hasMany(Booking, {
  foreignKey: 'roomId',
  as: 'bookings'
});

HotelStaff.hasMany(Booking, {
  foreignKey: 'createdByStaffId',
  as: 'createdBookings'
});

Voucher.hasMany(Booking, {
  foreignKey: 'voucherId',
  as: 'bookings'
});

// Review associations
Review.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

Review.belongsTo(Booking, {
  foreignKey: 'bookingId',
  as: 'booking'
});

User.hasMany(Review, {
  foreignKey: 'userId',
  as: 'reviews'
});

Booking.hasOne(Review, {
  foreignKey: 'bookingId',
  as: 'review'
});

// SupplyItem associations
SupplyItem.hasMany(Inventory, {
  foreignKey: 'supplyItemId',
  as: 'inventories'
});

SupplyItem.hasMany(HotelItem, {
  foreignKey: 'supplyItemId',
  as: 'hotelItems'
});

// Inventory associations
Inventory.belongsTo(SupplyItem, {
  foreignKey: 'supplyItemId',
  as: 'supplyItem'
});

Inventory.belongsTo(Hotel, {
  foreignKey: 'hotelId',
  as: 'hotel'
});

Hotel.hasMany(Inventory, {
  foreignKey: 'hotelId',
  as: 'inventories'
});

Inventory.hasMany(InventoryTransaction, {
  foreignKey: 'inventoryId',
  as: 'inventoryTransactions'
});

// InventoryTransaction associations
InventoryTransaction.belongsTo(Inventory, {
  foreignKey: 'inventoryId',
  as: 'inventory'
});

InventoryTransaction.belongsTo(User, {
  foreignKey: 'staffId',
  as: 'staff'
});

InventoryTransaction.belongsTo(BookingCharge, {
  foreignKey: 'bookingChargeId',
  as: 'bookingCharge'
});

User.hasMany(InventoryTransaction, {
  foreignKey: 'staffId',
  as: 'inventoryTransactions'
});

BookingCharge.hasMany(InventoryTransaction, {
  foreignKey: 'bookingChargeId',
  as: 'inventoryTransactions'
});

// ExpenseVoucher associations
ExpenseVoucher.belongsTo(Hotel, {
  foreignKey: 'hotelId',
  as: 'hotel'
});

ExpenseVoucher.belongsTo(User, {
  foreignKey: 'staffId',
  as: 'staff'
});

Hotel.hasMany(ExpenseVoucher, {
  foreignKey: 'hotelId',
  as: 'expenseVouchers'
});

User.hasMany(ExpenseVoucher, {
  foreignKey: 'staffId',
  as: 'expenseVouchers'
});

// HotelItem associations
HotelItem.belongsTo(Hotel, {
  foreignKey: 'hotelId',
  as: 'hotel'
});

HotelItem.belongsTo(SupplyItem, {
  foreignKey: 'supplyItemId',
  as: 'supplyItem'
});

Hotel.hasMany(HotelItem, {
  foreignKey: 'hotelId',
  as: 'hotelItems'
});

// BookingCharge associations
BookingCharge.belongsTo(Booking, {
  foreignKey: 'bookingId',
  as: 'booking'
});

BookingCharge.belongsTo(HotelItem, {
  foreignKey: 'hotelItemId',
  as: 'hotelItem'
});

BookingCharge.belongsTo(User, {
  foreignKey: 'staffId',
  as: 'staff'
});

Booking.hasMany(BookingCharge, {
  foreignKey: 'bookingId',
  as: 'charges'
});

HotelItem.hasMany(BookingCharge, {
  foreignKey: 'hotelItemId',
  as: 'bookingCharges'
});

User.hasMany(BookingCharge, {
  foreignKey: 'staffId',
  as: 'bookingCharges'
});

// Voucher associations
Voucher.belongsTo(Hotel, {
  foreignKey: 'hotelId',
  as: 'hotel'
});

Hotel.hasMany(Voucher, {
  foreignKey: 'hotelId',
  as: 'vouchers'
});

// Payment associations
Payment.belongsTo(Booking, {
  foreignKey: 'bookingId',
  as: 'booking'
});

Booking.hasMany(Payment, {
  foreignKey: 'bookingId',
  as: 'payments'
});

// VoucherUsage associations
VoucherUsage.belongsTo(Voucher, {
  foreignKey: 'voucherId',
  as: 'voucher'
});

VoucherUsage.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

VoucherUsage.belongsTo(Booking, {
  foreignKey: 'bookingId',
  as: 'booking'
});

Voucher.hasMany(VoucherUsage, {
  foreignKey: 'voucherId',
  as: 'usages'
});

User.hasMany(VoucherUsage, {
  foreignKey: 'userId',
  as: 'voucherUsages'
});

Booking.hasMany(VoucherUsage, {
  foreignKey: 'bookingId',
  as: 'voucherUsages'
});

// RoomImage associations
RoomImage.belongsTo(Room, {
  foreignKey: 'roomId',
  as: 'room'
});

Room.hasMany(RoomImage, {
  foreignKey: 'roomId',
  as: 'images'
});

export {
  User,
  Role,
  Hotel,
  HotelStaff,
  RoomType,
  Room,
  Booking,
  Review,
  SupplyItem,
  Inventory,
  InventoryTransaction,
  ExpenseVoucher,
  HotelItem,
  BookingCharge,
  Voucher,
  Payment,
  VoucherUsage,
  RoomImage
};
