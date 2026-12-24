import Voucher from './voucher.model.js';
import Booking from '../bookings/booking.model.js';
import { Op } from 'sequelize';
import { sequelize } from '../../config/sequelize.js';
import Hotel from '../hotels/hotel.model.js';
import VoucherUsage from '../voucher-usages/voucher-usage.model.js';
import User from '../users/user.model.js';
import Room from '../rooms/room.model.js';

class VoucherService {
  async getAllVouchers(filters = {}) {
    const { page = 1, limit = 10, search, isActive, hotelId, includeDeleted = false, status } = filters;
    const offset = (page - 1) * limit;

    const whereClause = {};

    if (isActive !== undefined) {
      whereClause.isActive = isActive === 'true' || isActive === true;
    }
    if (hotelId) whereClause.hotelId = hotelId;
    if (search) {
      whereClause[Op.or] = [
        { code: { [Op.like]: `%${search}%` } },
        { name: { [Op.like]: `%${search}%` } }
      ];
    }

    if (status === 'expired') {
      whereClause.endAt = { [Op.lt]: new Date() };
    }

    const include = [
      {
        model: Hotel,
        as: 'hotel',
        required: false
      },
      {
        model: VoucherUsage,
        as: 'usages',
        required: false
      },
    ];

    const { count, rows } = await Voucher.findAndCountAll({
      distinct: true,
      where: whereClause,
      include: include,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
      paranoid: !includeDeleted
    });

    return {
      items: rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    };
  }

  async getVoucherById(id, includeDeleted = false) {
    return await Voucher.findByPk(id, {
      paranoid: !includeDeleted,
      include: [
        {
          model: Hotel,
          as: 'hotel',
          required: false
        },
        {
          model: VoucherUsage,
          as: 'usages',
          required: false,
          include: [
            {
              model: Booking,
              as: 'booking',
              required: false,
              include: [
                {
                  model: Room,
                  as: 'room',
                  required: false
                }
              ]
            },
            {
              model: User,
              as: 'user',
              attributes: ['id', 'fullName', 'email'],
              required: false
            }
          ]
        },
      ]
    });
  }

  async getVoucherByCode(code) {
    return await Voucher.findOne({
      where: { code, isActive: true }
    });
  }

  /**
   * Vouchers the user may still use at this hotel (active, in date window, under global and per-user limits).
   * minOrderAmount / order-total eligibility is left to the caller (e.g. booking flow elsewhere).
   *
   * @param {{ userId: string, hotelId: string }} params
   */
  async getSelectableVouchers(params) {
    const { userId, hotelId } = params;

    const now = new Date();

    const candidates = await Voucher.findAll({
      where: {
        isActive: true,
        [Op.or]: [{ hotelId: null }, { hotelId }]
      },
      include: [{ model: Hotel, as: 'hotel', required: false }],
      order: [['createdAt', 'DESC']]
    });

    const selectable = [];

    for (const voucher of candidates) {
      if (voucher.startAt && new Date(voucher.startAt) > now) {
        continue;
      }
      if (voucher.endAt && new Date(voucher.endAt) < now) {
        continue;
      }

      if (voucher.usageLimit) {
        const usageCount = await Booking.count({
          where: { voucherId: voucher.id, status: { [Op.ne]: 'CANCELLED' } }
        });
        if (usageCount >= voucher.usageLimit) {
          continue;
        }
      }

      if (voucher.perUserLimit) {
        const userUsageCount = await Booking.count({
          where: {
            voucherId: voucher.id,
            status: { [Op.ne]: 'CANCELLED' },
            customerId: userId
          }
        });
        if (userUsageCount >= voucher.perUserLimit) {
          continue;
        }
      }

      selectable.push(voucher);
    }

    return selectable;
  }

  async createVoucher(data) {
    return await Voucher.create(data);
  }

  async updateVoucher(id, data) {
    const voucher = await Voucher.findByPk(id);
    if (!voucher) {
      throw new Error('Voucher not found');
    }

    await voucher.update(data);
    return voucher;
  }

  async deleteVoucher(id) {
    const voucher = await Voucher.findByPk(id);
    if (!voucher) {
      throw new Error('Voucher not found');
    }

    await voucher.destroy();
    return true;
  }

  async restoreVoucher(id) {
    const voucher = await Voucher.findByPk(id, { paranoid: false });
    if (!voucher) {
      throw new Error('Voucher not found');
    }

    await voucher.restore();
    return voucher;
  }

  async applyVoucherToBooking(bookingId, voucherCode, userId) {
    const transaction = await sequelize.transaction();
    try {
      // Get voucher
      const voucher = await Voucher.findOne({
        where: { code: voucherCode, isActive: true },
        transaction
      });

      if (!voucher) {
        throw new Error('Voucher not found or inactive');
      }

      // Check validity dates
      const now = new Date();
      if (voucher.startAt && new Date(voucher.startAt) > now) {
        throw new Error('Voucher is not yet valid');
      }
      if (voucher.endAt && new Date(voucher.endAt) < now) {
        throw new Error('Voucher has expired');
      }

      // Get booking
      const booking = await Booking.findByPk(bookingId, {
        transaction
      });

      if (!booking) {
        throw new Error('Booking not found');
      }

      // Check if booking already has a voucher
      if (booking.voucherId) {
        throw new Error('Booking already has a voucher applied');
      }

      // Check usage limits (count bookings using this voucher)
      if (voucher.usageLimit) {
        const usageCount = await Booking.count({
          where: { voucherId: voucher.id, status: { [Op.ne]: 'CANCELLED' } },
          transaction
        });
        if (usageCount >= voucher.usageLimit) {
          throw new Error('Voucher usage limit reached');
        }
      }

      // Check per user limit (count bookings by this user using this voucher)
      if (voucher.perUserLimit) {
        const userUsageCount = await Booking.count({
          where: {
            voucherId: voucher.id,
            status: { [Op.ne]: 'CANCELLED' },
            customerId: userId
          },
          transaction
        });
        if (userUsageCount >= voucher.perUserLimit) {
          throw new Error('User voucher usage limit reached');
        }
      }

      // Calculate discount amount
      let discountAmount = 0;
      const roomSubtotal = parseFloat(booking.roomSubtotal || 0);
      const extraAmount = parseFloat(booking.extraAmount || 0);

      if (voucher.appliesTo === 'ROOM') {
        const applicableAmount = roomSubtotal;
        if (voucher.minOrderAmount && applicableAmount < voucher.minOrderAmount) {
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
      } else if (voucher.appliesTo === 'EXTRA') {
        const applicableAmount = extraAmount;
        if (voucher.minOrderAmount && applicableAmount < voucher.minOrderAmount) {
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
      } else { // TOTAL
        const applicableAmount = roomSubtotal + extraAmount;
        if (voucher.minOrderAmount && applicableAmount < voucher.minOrderAmount) {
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

      // Update booking
      const totalPrice = roomSubtotal + extraAmount - discountAmount;
      await booking.update({
        voucherId: voucher.id,
        discountAmount,
        totalPrice
      }, { transaction });

      await transaction.commit();
      return await Booking.findByPk(bookingId, { transaction: null });
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async removeVoucherFromBooking(bookingId) {
    const transaction = await sequelize.transaction();
    try {
      const booking = await Booking.findByPk(bookingId, { transaction });
      if (!booking) {
        throw new Error('Booking not found');
      }

      if (!booking.voucherId) {
        throw new Error('No voucher applied to this booking');
      }

      // Recalculate booking totals
      const roomSubtotal = parseFloat(booking.roomSubtotal || 0);
      const extraAmount = parseFloat(booking.extraAmount || 0);
      const totalPrice = roomSubtotal + extraAmount;

      await booking.update({
        voucherId: null,
        discountAmount: 0,
        totalPrice
      }, { transaction });

      await transaction.commit();
      return await Booking.findByPk(bookingId, { transaction: null });
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async getStatistics() {
    const [totalVouchers, activeVouchers, percent, fixed, room, extra, total] = await Promise.all([
      Voucher.count(),
      Voucher.count({ where: { isActive: true } }),
      Voucher.count({ where: { discountType: 'PERCENT' } }),
      Voucher.count({ where: { discountType: 'FIXED' } }),
      Voucher.count({ where: { appliesTo: 'ROOM' } }),
      Voucher.count({ where: { appliesTo: 'EXTRA' } }),
      Voucher.count({ where: { appliesTo: 'TOTAL' } })
    ]);

    return {
      totalVouchers,
      activeVouchers,
      inactiveVouchers: totalVouchers - activeVouchers,
      vouchersByDiscountType: { PERCENT: percent, FIXED: fixed },
      vouchersByAppliesTo: { ROOM: room, EXTRA: extra, TOTAL: total }
    };
  }
}

export default new VoucherService();

