import Booking from './booking.model.js';
import { Op } from 'sequelize';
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
import { getPaymentSummary } from '../payments/payment-summary.service.js';
import paymentService from '../payments/payment.service.js';
import Payment from '../payments/payment.model.js';
import Review from '../reviews/review.model.js';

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

  async getAllBookings(filters = {}) {
    const { page = 1, limit = 10, search, status, customerId, roomId, hotelId, includeDeleted = false, startDate, endDate } = filters;
    const normalizedPage = parseInt(page, 10);
    const normalizedLimit = parseInt(limit, 10);
    const offset = (normalizedPage - 1) * normalizedLimit;

    const whereClause = {};

    if (status) whereClause.status = status;
    if (customerId) whereClause.customerId = customerId;
    if (roomId) whereClause.roomId = roomId;
    if (hotelId) {
      whereClause['$room.hotelId$'] = hotelId;
    }
    if (startDate && endDate) {
      const endOfDay = new Date(endDate);
      endOfDay.setHours(23, 59, 59, 999);
      whereClause.createdAt = {
        [Op.gte]: new Date(startDate),
        [Op.lte]: endOfDay
      };
    }

    const { count, rows } = await Booking.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Room,
          as: 'room',
          include: [
            { model: RoomType, as: 'type' },
            { model: Hotel, as: 'hotel' }
          ]
        },
        { model: User, as: 'customer' },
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
      order: [['createdAt', 'DESC']],
      paranoid: !includeDeleted,
      distinct: true,
      col: 'id',
    });

    const itemsWithPaymentSummary = await Promise.all(
      rows.map(async (booking) => ({
        ...booking.toJSON(),
        paymentSummary: await getPaymentSummary(booking.id)
      }))
    );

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

  async getBookingById(id, includeDeleted = false) {
    const booking = await Booking.findByPk(id, {
      include: [
        {
          model: Room,
          as: 'room',
          include: [
            { model: RoomType, as: 'type' },
            { model: Hotel, as: 'hotel' }
          ]
        },
        { model: User, as: 'customer' },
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
      paymentSummary: await getPaymentSummary(booking.id)
    };
  }

  async createBooking(data) {
    const transaction = await sequelize.transaction();
    try {
      // Calculate rental days
      const checkinDate = new Date(data.checkinDate);
      const checkoutDate = new Date(data.checkoutDate);
      const rentalDay = (checkoutDate - checkinDate) / (1000 * 60 * 60 * 24);

      // Get room and room type to get price
      const room = await Room.findByPk(data.roomId, {
        include: [{ model: RoomType, as: 'type' }],
        transaction
      });

      if (!room) {
        throw new Error('Room not found');
      }

      const pricePerNight = parseFloat(room.type.pricePerNight);
      const extraAmount = 0;
      let discountAmount = 0;

      if (data.voucherId) {
        const voucher = await Voucher.findOne({
          where: { id: data.voucherId, isActive: true },
          transaction
        });

        if (!voucher) {
          throw new Error('Voucher not found or inactive');
        }

        const now = new Date();
        if (voucher.startAt && new Date(voucher.startAt) > now) {
          throw new Error('Voucher is not yet valid');
        }
        if (voucher.endAt && new Date(voucher.endAt) < now) {
          throw new Error('Voucher has expired');
        }

        if (voucher.usageLimit) {
          const usageCount = await Booking.count({
            where: { voucherId: voucher.id },
            transaction
          });
          if (usageCount >= voucher.usageLimit) {
            throw new Error('Voucher usage limit reached');
          }
        }

        if (voucher.perUserLimit) {
          const userUsageCount = await Booking.count({
            where: {
              voucherId: voucher.id,
              customerId: data.customerId
            },
            transaction
          });
          if (userUsageCount >= voucher.perUserLimit) {
            throw new Error('User voucher usage limit reached');
          }
        }

        const applicableAmount = voucher.appliesTo === 'EXTRA'
          ? extraAmount
          : voucher.appliesTo === 'ROOM'
            ? pricePerNight * rentalDay
            : (pricePerNight * rentalDay) + extraAmount;

        if (voucher.minOrderAmount && applicableAmount < parseFloat(voucher.minOrderAmount)) {
          throw new Error(`Minimum order amount of ${voucher.minOrderAmount} required`);
        }

        if (voucher.discountType === 'PERCENT') {
          discountAmount = (applicableAmount * parseFloat(voucher.discountValue)) / 100;
          if (voucher.maxDiscount) {
            discountAmount = Math.min(discountAmount, parseFloat(voucher.maxDiscount));
          }
        } else {
          discountAmount = parseFloat(voucher.discountValue);
        }
      }

      const amountData = this.calculateBookingAmount(
        pricePerNight,
        rentalDay,
        extraAmount,
        discountAmount
      );

      const bookingData = {
        ...data,
        ...amountData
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

      await transaction.commit();

      return await this.getBookingById(booking.id);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async updateBooking(id, data) {
    const booking = await Booking.findByPk(id);
    if (!booking) {
      throw new Error('Booking not found');
    }

    const hadVoucher = !!booking.voucherId;

    // Recalculate if dates changed
    if (data.checkinDate || data.checkoutDate) {
      const checkinDate = new Date(data.checkinDate || booking.checkinDate);
      const checkoutDate = new Date(data.checkoutDate || booking.checkoutDate);
      const rentalDay = (checkoutDate - checkinDate) / (1000 * 60 * 60 * 24);

      if (booking.pricePerNight) {
        const amountData = this.calculateBookingAmount(
          data.pricePerNight ?? booking.pricePerNight,
          rentalDay,
          data.extraAmount ?? booking.extraAmount ?? 0,
          data.discountAmount ?? booking.discountAmount ?? 0
        );

        data.pricePerNight = amountData.pricePerNight;
        data.roomSubtotal = amountData.roomSubtotal;
        data.extraAmount = amountData.extraAmount;
        data.discountAmount = amountData.discountAmount;
        data.totalPrice = amountData.totalPrice;
      }
    }

    await booking.update(data);

    if (data.status === 'CANCELLED' && hadVoucher) {
      const usage = await VoucherUsage.findOne({
        where: { bookingId: booking.id }
      });
      if (usage) {
        await usage.destroy();
      }
    }

    return booking;
  }

  async cancelBooking(id, staffId = null) {
    const transaction = await sequelize.transaction();
    try {
      const booking = await Booking.findByPk(id, {
        include: [{ model: Room, as: 'room' }],
        transaction
      });
      if (!booking) {
        throw new Error('Booking not found');
      }

      const hotelId = booking.room.hotelId;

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

      if (booking.paymentStatus === 'PAID') {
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

  async deleteBooking(id) {
    return this.cancelBooking(id);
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

  async restoreBooking(id) {
    const booking = await Booking.findByPk(id, { paranoid: false });
    if (!booking) {
      throw new Error('Booking not found');
    }

    await booking.restore();
    return booking;
  }
}

export default new BookingService();

