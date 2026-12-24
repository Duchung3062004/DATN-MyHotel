import Booking from './booking.model.js';
import { Op, Transaction } from 'sequelize';
import { accessError } from '../../middlewares/hotel-access.js';
import { sequelize } from '../../config/sequelize.js';
import Room from '../rooms/room.model.js';
import RoomType from '../room-types/room-type.model.js';
import User from '../users/user.model.js';
import Hotel from '../hotels/hotel.model.js';
import Voucher from '../vouchers/voucher.model.js';
import VoucherUsage from '../voucher-usages/voucher-usage.model.js';
import BookingCharge from '../booking-charges/booking-charge.model.js';
import HotelItem from '../hotel-items/hotel-item.model.js';
import SupplyItem from '../supply-items/supply-item.model.js';
import Inventory from '../inventories/inventory.model.js';
import InventoryTransaction from '../inventory-transactions/inventory-transaction.model.js';
import { getPaymentSummary, summarizePayments } from '../payments/payment-summary.service.js';
import paymentService from '../payments/payment.service.js';
import Payment from '../payments/payment.model.js';
import Review from '../reviews/review.model.js';

const occupyingStatuses = ['PENDING', 'CONFIRMED', 'CHECKED_IN'];
const scheduleTransaction = { isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED };

function bookingNotFound() {
  return accessError(404, 'BOOKING_NOT_FOUND', 'Booking not found');
}

function assertBookingScope(scope, booking, room) {
  if ((scope.customerId && scope.customerId.toLowerCase() !== booking.customerId.toLowerCase()) ||
      (scope.hotelIds && !scope.hotelIds.includes(room?.hotelId))) {
    throw bookingNotFound();
  }
}

function bookingDates(checkin, checkout) {
  const checkinDate = new Date(checkin);
  const checkoutDate = new Date(checkout);
  checkinDate.setMilliseconds(0);
  checkoutDate.setMilliseconds(0);
  const nights = (checkoutDate - checkinDate) / 86400000;
  if (!(nights > 0) || !Number.isInteger(nights)) {
    throw accessError(400, 'INVALID_BOOKING_DATES', 'Check-out date must be after check-in date');
  }
  return { checkinDate, checkoutDate };
}

async function lockRooms(roomIds, transaction) {
  // Acquire the same room rows in the same order, including when switching rooms.
  const rooms = new Map();
  for (const id of [...new Set(roomIds.map(value => value.toLowerCase()))].sort()) {
    const room = await Room.findByPk(id, { paranoid: false, transaction, lock: transaction.LOCK.UPDATE });
    if (room) rooms.set(id, room);
  }
  return rooms;
}

async function assertRoomAvailable(roomId, dates, transaction, excludeBookingId) {
  const where = {
    roomId,
    status: { [Op.in]: occupyingStatuses },
    checkinDate: { [Op.lt]: dates.checkoutDate },
    checkoutDate: { [Op.gt]: dates.checkinDate }
  };
  if (excludeBookingId) where.id = { [Op.ne]: excludeBookingId };

  // READ COMMITTED sees changes committed by the last transaction holding the room row.
  const overlap = await Booking.findOne({ attributes: ['id'], where, transaction });
  if (overlap) {
    throw accessError(409, 'BOOKING_DATE_CONFLICT', 'Phòng đã có đơn trong khoảng thời gian này.');
  }
}

function roomFilter(hotelId, scope) {
  if (scope.hotelIds) {
    const allowed = hotelId ? scope.hotelIds.filter(id => id.toLowerCase() === hotelId.toLowerCase()) : scope.hotelIds;
    return { hotelId: { [Op.in]: allowed } };
  }
  return hotelId ? { hotelId } : undefined;
}

async function restoreInventoryOnCancel(hotelId, supplyItemId, quantityInt, transaction) {
  let inventory = await Inventory.findOne({
    where: { hotelId, supplyItemId },
    transaction
  });

  if (!inventory) {
    inventory = await Inventory.create(
      {
        hotelId,
        supplyItemId,
        quantity: 0
      },
      { transaction }
    );
  }

  await inventory.increment('quantity', { by: quantityInt, transaction });

  await InventoryTransaction.create(
    {
      inventoryId: inventory.id,
      quantity: quantityInt,
      transaction_type: 'IN',
      staffId: null,
      notes: 'Booking cancelled — inventory restore'
    },
    { transaction }
  );
}

class BookingService {
  calculateBookingAmount(pricePerNight, rentalDay, extraAmount = 0, discountAmount = 0) {
    const normalizedPricePerNight = parseFloat(pricePerNight || 0);
    const normalizedRentalDay = parseFloat(rentalDay || 0);
    const normalizedExtraAmount = parseFloat(extraAmount || 0);
    const normalizedDiscountAmount = parseFloat(discountAmount || 0);
    const roomSubtotal = normalizedPricePerNight * normalizedRentalDay;
    const totalPrice = roomSubtotal + normalizedExtraAmount - normalizedDiscountAmount;

    return {
      pricePerNight: normalizedPricePerNight,
      roomSubtotal,
      extraAmount: normalizedExtraAmount,
      discountAmount: normalizedDiscountAmount,
      totalPrice
    };
  }

  async getAllBookings(filters = {}, scope = {}) {
    const { page = 1, limit = 10, search, status, customerId, roomId, hotelId, includeDeleted = false, startDate, endDate } = filters;
    const normalizedPage = parseInt(page, 10);
    const normalizedLimit = parseInt(limit, 10);
    const offset = (normalizedPage - 1) * normalizedLimit;

    const whereClause = {};

    if (status) whereClause.status = status;
    if (scope.customerId && customerId && customerId.toLowerCase() !== scope.customerId.toLowerCase()) {
      whereClause.customerId = { [Op.in]: [] };
    } else if (scope.customerId || customerId) {
      whereClause.customerId = scope.customerId || customerId;
    }
    if (roomId) whereClause.roomId = roomId;
    const hotelFilter = roomFilter(hotelId, scope);
    if (startDate && endDate) {
      whereClause.createdAt = {
        [Op.gte]: new Date(startDate + 'T00:00:00+07:00'),
        [Op.lte]: new Date(endDate + 'T23:59:59.999+07:00')
      };
    }

    const { count, rows } = await Booking.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Room,
          as: 'room',
          where: hotelFilter,
          paranoid: !hotelFilter,
          include: [
            { model: RoomType, as: 'type' },
            { model: Hotel, as: 'hotel' }
          ]
        },
        { model: User, as: 'customer', attributes: { exclude: ['password'] } },
        { model: Voucher, as: 'voucher', required: false },
        {
          model: BookingCharge, as: 'charges',
          separate: true,
          include: [
            {
              model: HotelItem, as: 'hotelItem', include: [
                { model: SupplyItem, as: 'supplyItem' }
              ]
            }
          ]
        },
        {
          model: Payment, as: 'payments', required: false, separate: true
        }
      ],
      limit: normalizedLimit,
      offset,
      order: [['createdAt', 'DESC'], ['id', 'ASC']],
      paranoid: !includeDeleted,
      distinct: true,
      col: 'id',
    });

    const itemsWithPaymentSummary = rows.map(booking => ({
      ...booking.toJSON(),
      paymentSummary: summarizePayments(booking, booking.payments)
    }));

    return {
      items: itemsWithPaymentSummary,
      pagination: {
        currentPage: normalizedPage,
        totalPages: Math.ceil(count / normalizedLimit),
        totalItems: count,
        itemsPerPage: normalizedLimit
      }
    };
  }

  async getBookingById(id, includeDeleted = false, scope = {}) {
    const hotelFilter = roomFilter(undefined, scope);
    const booking = await Booking.findOne({
      where: { id, ...(scope.customerId ? { customerId: scope.customerId } : {}) },
      include: [
        {
          model: Room,
          as: 'room',
          where: hotelFilter,
          paranoid: !hotelFilter,
          include: [
            { model: RoomType, as: 'type' },
            { model: Hotel, as: 'hotel' }
          ]
        },
        { model: User, as: 'customer', attributes: { exclude: ['password'] } },
        { model: Voucher, as: 'voucher', required: false },
        {
          model: BookingCharge, as: 'charges',
          include: [
            {
              model: HotelItem, as: 'hotelItem', include: [
                { model: SupplyItem, as: 'supplyItem' }
              ]
            }
          ]
        },
        {
          model: Payment, as: 'payments', required: false, separate: true
        },
        {
          model: Review, as: 'review', required: false
        }

      ],
      paranoid: !includeDeleted
    });

    if (!booking) return null;

    return {
      ...booking.toJSON(),
      paymentSummary: summarizePayments(booking, booking.payments)
    };
  }

  async voucherDiscount(voucherId, hotelId, customerId, roomTotal, extra, transaction, excludeId) {
    if (!voucherId) return 0;
    const voucher = await Voucher.findByPk(voucherId, { transaction, lock: transaction.LOCK.UPDATE });
    const now = new Date();
    const invalid = message => accessError(400, 'INVALID_VOUCHER', message);
    if (!voucher?.isActive || (voucher.hotelId && voucher.hotelId !== hotelId) ||
        (voucher.startAt && voucher.startAt > now) || (voucher.endAt && voucher.endAt < now)) {
      throw invalid('Mã giảm giá không áp dụng tại khách sạn này hoặc đã hết hạn');
    }
    const where = { voucherId, status: { [Op.ne]: 'CANCELLED' } };
    if (excludeId) where.id = { [Op.ne]: excludeId };
    if ((voucher.usageLimit && await Booking.count({ where, transaction }) >= voucher.usageLimit) ||
        (voucher.perUserLimit && await Booking.count({ where: { ...where, customerId }, transaction }) >= voucher.perUserLimit)) {
      throw invalid('Đã hết lượt sử dụng mã giảm giá');
    }
    const base = voucher.appliesTo === 'EXTRA' ? extra : voucher.appliesTo === 'ROOM' ? roomTotal : roomTotal + extra;
    if (base <= 0 || base < Number(voucher.minOrderAmount || 0)) throw invalid('Đơn chưa đủ điều kiện áp dụng mã giảm giá');
    const discount = voucher.discountType === 'PERCENT'
      ? Math.min(base * Number(voucher.discountValue) / 100, Number(voucher.maxDiscount) || Infinity)
      : Number(voucher.discountValue);
    return Math.min(base, Math.round(discount));
  }

  async createBooking(data, scope = {}) {
    const dates = bookingDates(data.checkinDate, data.checkoutDate);
    const rentalDay = (dates.checkoutDate - dates.checkinDate) / (1000 * 60 * 60 * 24);
    const status = scope.customerId ? 'PENDING' : data.status ?? 'PENDING';

    const booking = await sequelize.transaction(scheduleTransaction, async transaction => {
      const rooms = await lockRooms([data.roomId], transaction);
      const room = rooms.get(data.roomId.toLowerCase());
      if (!room || room.deletedAt) throw accessError(404, 'ROOM_NOT_FOUND', 'Room not found');
      assertBookingScope(scope, data, room);
      if (occupyingStatuses.includes(status)) {
        if (room.status !== 'AVAILABLE') throw accessError(400, 'ROOM_UNAVAILABLE', 'Phòng đang khóa');
        await assertRoomAvailable(room.id, dates, transaction);
      }

      const type = await RoomType.findByPk(room.typeId, { transaction });
      if (!type) throw accessError(404, 'ROOM_TYPE_NOT_FOUND', 'Room type not found');
      const pricePerNight = parseFloat(type.pricePerNight);
      const extraAmount = scope.customerId ? 0 : Number(data.extraAmount ?? 0);
      const discountAmount = await this.voucherDiscount(data.voucherId, room.hotelId, data.customerId,
        pricePerNight * rentalDay, extraAmount, transaction);

      const amountData = this.calculateBookingAmount(
        pricePerNight,
        rentalDay,
        extraAmount,
        discountAmount
      );

      const bookingData = {
        ...data,
        ...dates,
        ...amountData,
        roomId: room.id,
        status,
        paymentStatus: amountData.totalPrice === 0 ? 'PAID' : 'UNPAID',
        ...(scope.customerId ? { createdByStaffId: null } : {})
      };

      const booking = await Booking.create(bookingData, { transaction });

      if (data.voucherId) {
        await VoucherUsage.create(
          {
            voucherId: data.voucherId,
            userId: data.customerId,
            bookingId: booking.id
          },
          { transaction }
        );
      }

      return booking;
    });

    return this.getBookingById(booking.id, false, scope);
  }

  async updateBooking(id, data, scope = {}) {
    if (data.status === 'CANCELLED') {
      await this.cancelBooking(id, null, scope);
      return this.getBookingById(id, false, scope);
    }
    return sequelize.transaction(scheduleTransaction, async transaction => {
      const booking = await Booking.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
      if (!booking) throw bookingNotFound();

      const roomId = (data.roomId ?? booking.roomId).toLowerCase();
      const currentRoomId = booking.roomId.toLowerCase();
      const rooms = await lockRooms([currentRoomId, roomId], transaction);
      const currentRoom = rooms.get(currentRoomId);
      const room = rooms.get(roomId);
      assertBookingScope(scope, booking, currentRoom);
      assertBookingScope(scope, booking, room);
      if (roomId !== currentRoomId && (!room || room.deletedAt)) {
        throw accessError(404, 'ROOM_NOT_FOUND', 'Room not found');
      }

      const changes = { ...data };
      const status = changes.status ?? booking.status;
      const datesEdited = changes.checkinDate !== undefined || changes.checkoutDate !== undefined;
      const dates = datesEdited
        ? bookingDates(changes.checkinDate ?? booking.checkinDate, changes.checkoutDate ?? booking.checkoutDate)
        : { checkinDate: booking.checkinDate, checkoutDate: booking.checkoutDate };
      const datesChanged = datesEdited && (dates.checkinDate.getTime() !== booking.checkinDate.getTime() ||
        dates.checkoutDate.getTime() !== booking.checkoutDate.getTime());
      const claimsSchedule = occupyingStatuses.includes(status) &&
        (roomId !== currentRoomId || datesChanged || !occupyingStatuses.includes(booking.status));
      if (claimsSchedule) {
        if (!room || room.deletedAt) throw accessError(404, 'ROOM_NOT_FOUND', 'Room not found');
        if (room.status !== 'AVAILABLE') throw accessError(400, 'ROOM_UNAVAILABLE', 'Phòng đang khóa');
        await assertRoomAvailable(room.id, bookingDates(dates.checkinDate, dates.checkoutDate), transaction, booking.id);
      }

      if (booking.status === 'CANCELLED') throw accessError(400, 'BOOKING_CANCELLED', 'Đơn đã hủy');
      const voucherId = changes.voucherId === undefined ? booking.voucherId : changes.voucherId;
      const extraAmount = Number(changes.extraAmount ?? booking.extraAmount ?? 0);
      const voucherChanged = voucherId !== booking.voucherId;
      if (datesEdited) Object.assign(changes, dates);
      if (datesChanged || roomId !== currentRoomId || voucherChanged || extraAmount !== Number(booking.extraAmount)) {
        const charges = Number(await BookingCharge.sum('amount', { where: { bookingId: id }, transaction }) || 0);
        if (charges > extraAmount || (charges && room.hotelId !== currentRoom.hotelId)) {
          throw accessError(400, 'INVALID_CHARGES', 'Vui lòng kiểm tra dịch vụ đã ghi nhận trước khi đổi phòng hoặc chi phí');
        }
        const price = roomId === currentRoomId ? Number(booking.pricePerNight)
          : Number((await RoomType.findByPk(room.typeId, { transaction }))?.pricePerNight);
        if (!Number.isFinite(price)) throw accessError(400, 'INVALID_PRICE', 'Không tìm thấy giá phòng');
        const nights = (dates.checkoutDate - dates.checkinDate) / 86400000;
        const discount = await this.voucherDiscount(voucherId, room.hotelId, booking.customerId, price * nights, extraAmount, transaction, id);
        Object.assign(changes, this.calculateBookingAmount(price, nights, extraAmount, discount));
      }
      if (voucherChanged) {
        await VoucherUsage.destroy({ where: { bookingId: id }, transaction });
        if (voucherId) await VoucherUsage.create({ bookingId: id, voucherId, userId: booking.customerId }, { transaction });
      }
      const { totalPaid } = await getPaymentSummary(id, transaction);
      const due = Number(changes.totalPrice ?? booking.totalPrice) - totalPaid;
      if (status === 'CHECKED_OUT' && due > 0) {
        throw accessError(400, 'BALANCE_DUE', 'Cần thanh toán đủ trước khi trả phòng');
      }
      changes.paymentStatus = due <= 0 ? 'PAID' : totalPaid > 0 ? 'PARTIALLY_PAID' : 'UNPAID';
      await booking.update(changes, { transaction });
      return booking;
    });
  }

  async cancelBooking(id, staffId = null, scope = {}) {
    const transaction = await sequelize.transaction();
    try {
      const booking = await Booking.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
      if (!booking) throw bookingNotFound();
      const room = await Room.findByPk(booking.roomId, { transaction, paranoid: false });
      assertBookingScope(scope, booking, room);
      if (booking.status === 'CANCELLED') {
        await transaction.commit();
        return true;
      }
      if (booking.status === 'CHECKED_OUT' || (scope.customerId && booking.status === 'CHECKED_IN')) {
        throw accessError(400, 'CANNOT_CANCEL', 'Không thể hủy đơn ở trạng thái này');
      }
      const hotelId = room.hotelId;

      const charges = await BookingCharge.findAll({
        where: { bookingId: id },
        include: [
          {
            model: HotelItem,
            as: 'hotelItem',
            include: [{ model: SupplyItem, as: 'supplyItem', required: false }]
          }
        ],
        transaction
      });

      for (const charge of charges) {
        const hi = charge.hotelItem;
        const si = hi?.supplyItem;
        if (si?.itemType === 'PRODUCT' && hi.supplyItemId) {
          const qtyInt = Math.ceil(parseFloat(charge.quantity));
          await restoreInventoryOnCancel(hotelId, hi.supplyItemId, qtyInt, transaction);
        }
      }

      await BookingCharge.destroy({
        where: { bookingId: id },
        transaction
      });

      const usage = await VoucherUsage.findOne({
        where: { bookingId: id },
        transaction
      });
      if (usage) {
        await usage.destroy({ transaction });
      }

      const { totalPaid } = await getPaymentSummary(id, transaction);
      if (totalPaid > 0) {
        await paymentService.refundPayment(
          booking.id,
          staffId ?? booking.createdByStaffId ?? null,
          transaction,
          true
        );
      }

      await booking.update(
        {
          status: 'CANCELLED',
          totalPrice: 0,
          discountAmount: 0,
          extraAmount: 0,
          roomSubtotal: 0,
          paymentStatus: 'UNPAID'
        },
        { transaction }
      );

      await transaction.commit();
      return true;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async deleteBooking(id, scope) {
    return this.cancelBooking(id, null, scope);
  }

  async getStatistics() {
    const [totalBookings, pending, confirmed, cancelled, totalRevenue] = await Promise.all([
      Booking.count(),
      Booking.count({ where: { status: 'PENDING' } }),
      Booking.count({ where: { status: 'CONFIRMED' } }),
      Booking.count({ where: { status: 'CANCELLED' } }),
      Booking.sum('totalPrice', { where: { status: 'CONFIRMED' } })
    ]);

    return {
      totalRevenue: totalRevenue || 0,
      totalBookings,
      bookingsByStatus: {
        PENDING: pending,
        CONFIRMED: confirmed,
        CANCELLED: cancelled
      }
    };
  }

  async restoreBooking(id, scope = {}) {
    return sequelize.transaction(scheduleTransaction, async transaction => {
      const booking = await Booking.findByPk(id, {
        paranoid: false,
        transaction,
        lock: transaction.LOCK.UPDATE
      });
      if (!booking) throw bookingNotFound();

      const rooms = await lockRooms([booking.roomId], transaction);
      const room = rooms.get(booking.roomId.toLowerCase());
      assertBookingScope(scope, booking, room);
      if (booking.deletedAt && occupyingStatuses.includes(booking.status)) {
        if (!room || room.deletedAt) throw accessError(404, 'ROOM_NOT_FOUND', 'Room not found');
        await assertRoomAvailable(room.id, bookingDates(booking.checkinDate, booking.checkoutDate), transaction, id);
      }
      return booking.restore({ transaction });
    });
  }
}

export default new BookingService();

