import BookingCharge from './booking-charge.model.js';
import Booking from '../bookings/booking.model.js';
import HotelItem from '../hotel-items/hotel-item.model.js';
import SupplyItem from '../supply-items/supply-item.model.js';
import Inventory from '../inventories/inventory.model.js';
import InventoryTransaction from '../inventory-transactions/inventory-transaction.model.js';
import Room from '../rooms/room.model.js';
import { sequelize } from '../../config/sequelize.js';
import { recalculateBookingAmount } from '../bookings/booking-amount.helper.js';
import {
  NotFoundError,
  BusinessRuleError,
  InsufficientStockError
} from '../../utils/errors.js';

async function rollbackIfNeeded(transaction) {
  if (!transaction || transaction.finished) return;
  await transaction.rollback();
}

async function ensureInventoryDeduct(hotelId, supplyItemId, quantityInt, staffId, notes, t, bookingChargeId = null) {
  let inventory = await Inventory.findOne({
    where: { hotelId, supplyItemId },
    transaction: t,
    lock: t.LOCK.UPDATE
  });

  if (!inventory) {
    inventory = await Inventory.create(
      {
        hotelId,
        supplyItemId,
        quantity: 0
      },
      { transaction: t }
    );
  }

  if (inventory.quantity < quantityInt) {
    throw new InsufficientStockError(
      `Insufficient inventory. Available: ${inventory.quantity}, Required: ${quantityInt}`
    );
  }

  await inventory.decrement('quantity', { by: quantityInt, transaction: t });

  await InventoryTransaction.create(
    {
      inventoryId: inventory.id,
      quantity: quantityInt,
      transaction_type: 'OUT',
      staffId,
      notes,
      bookingChargeId
    },
    { transaction: t }
  );
}

async function ensureInventoryRestore(hotelId, supplyItemId, quantityInt, staffId, notes, t, bookingChargeId = null) {
  let inventory = await Inventory.findOne({
    where: { hotelId, supplyItemId },
    transaction: t,
    lock: t.LOCK.UPDATE
  });

  if (!inventory) {
    inventory = await Inventory.create(
      {
        hotelId,
        supplyItemId,
        quantity: 0
      },
      { transaction: t }
    );
  }

  await inventory.increment('quantity', { by: quantityInt, transaction: t });

  await InventoryTransaction.create(
    {
      inventoryId: inventory.id,
      quantity: quantityInt,
      transaction_type: 'IN',
      staffId,
      notes,
      bookingChargeId
    },
    { transaction: t }
  );
}

class BookingChargeService {
  async getAllBookingCharges(filters = {}) {
    const { page = 1, limit = 10, bookingId, includeDeleted = false } = filters;
    const offset = (page - 1) * limit;

    const whereClause = {};

    if (bookingId) whereClause.bookingId = bookingId;

    const { count, rows } = await BookingCharge.findAndCountAll({
      where: whereClause,
      include: [
        { model: Booking, as: 'booking' },
        {
          model: HotelItem,
          as: 'hotelItem',
          include: [{ model: SupplyItem, as: 'supplyItem', required: false }]
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['chargedAt', 'DESC']],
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

  async getBookingChargeById(id, includeDeleted = false) {
    return await BookingCharge.findByPk(id, {
      include: [
        { model: Booking, as: 'booking' },
        {
          model: HotelItem,
          as: 'hotelItem',
          include: [{ model: SupplyItem, as: 'supplyItem', required: false }]
        }
      ],
      paranoid: !includeDeleted
    });
  }

  async createBookingCharge(data) {
    const { charges, booking } = await this.createBatch(data.bookingId, [data], data.staffId);
    return { charge: await this.getBookingChargeById(charges[0].id), booking };
  }

  async createBatch(bookingId, items, staffId) {
    return sequelize.transaction(async transaction => {
      const booking = await Booking.findByPk(bookingId, {
        include: [{ model: Room, as: 'room' }],
        transaction,
        lock: transaction.LOCK.UPDATE
      });

      if (!booking) {
        throw new NotFoundError('Booking not found');
      }

      if (['CHECKED_OUT', 'CANCELLED'].includes(booking.status)) {
        throw new BusinessRuleError('Cannot add charges to a checked-out or cancelled booking');
      }

      const charges = [];
      let delta = 0;
      for (const item of items) {
        const charge = await this.insertCharge({ ...item, bookingId, staffId }, booking, transaction);
        charges.push(charge);
        delta += Number(charge.amount);
      }
      const updated = await recalculateBookingAmount(bookingId, transaction, delta);
      return { charges, booking: updated };
    });
  }

  async insertCharge(data, booking, transaction) {
    const hotelItem = await HotelItem.findByPk(data.hotelItemId, {
      include: [{ model: SupplyItem, as: 'supplyItem', required: false }],
      transaction
    });

    if (!hotelItem) {
      throw new NotFoundError('Hotel item not found');
    }

    if (hotelItem.hotelId !== booking.room.hotelId) throw new BusinessRuleError('Dịch vụ không thuộc khách sạn này');
    if (!hotelItem.isActive) {
      throw new BusinessRuleError('Hotel item is not active');
    }

    const supplyItem = hotelItem.supplyItem;
    if (supplyItem?.itemType === 'PRODUCT') {
      if (!data.supplyItemId) {
        throw new BusinessRuleError('supplyItemId is required for product hotel items');
      }
      if (String(data.supplyItemId) !== String(hotelItem.supplyItemId)) {
        throw new BusinessRuleError('supplyItemId does not match hotel item');
      }
    } else if (data.supplyItemId) {
      throw new BusinessRuleError('supplyItemId is only allowed for product hotel items');
    }

    const quantity = parseFloat(data.quantity || 1);
    const unitPrice = parseFloat(hotelItem.sellPrice);
    const amount = quantity * unitPrice;

    const charge = await BookingCharge.create(
      {
        bookingId: data.bookingId,
        hotelItemId: data.hotelItemId,
        staffId: data.staffId,
        quantity,
        unitPrice,
        amount,
        chargedAt: data.chargedAt || new Date()
      },
      { transaction }
    );

    const hotelId = booking.room.hotelId;

    if (supplyItem?.itemType === 'PRODUCT' && data.supplyItemId) {
      const quantityInt = Math.ceil(quantity);
      await ensureInventoryDeduct(
        hotelId,
        hotelItem.supplyItemId,
        quantityInt,
        data.staffId,
        `Booking charge: ${supplyItem?.name ?? 'Item'}`,
        transaction,
        charge.id
      );
    }

    return charge;
  }

  async updateBookingCharge(id, data) {
    const transaction = await sequelize.transaction();
    try {
      const charge = await BookingCharge.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE
      });
      if (!charge) {
        throw new NotFoundError('Booking charge not found');
      }

      const hotelItem = await HotelItem.findByPk(charge.hotelItemId, {
        include: [{ model: SupplyItem, as: 'supplyItem', required: false }],
        transaction
      });

      if (!hotelItem) {
        throw new NotFoundError('Hotel item not found');
      }

      const quantity = parseFloat(data.quantity !== undefined ? data.quantity : charge.quantity);
      const unitPrice = parseFloat(hotelItem.sellPrice);
      const amount = quantity * unitPrice;

      const deltaAmount = amount - Number(charge.amount);
      const oldQtyInt = Math.ceil(parseFloat(charge.quantity));
      const newQtyInt = Math.ceil(quantity);

      await charge.update(
        {
          quantity,
          unitPrice,
          amount
        },
        { transaction }
      );

      const supplyItem = hotelItem.supplyItem;
      const booking = await Booking.findByPk(charge.bookingId, {
        include: [{ model: Room, as: 'room' }],
        transaction,
        lock: transaction.LOCK.UPDATE
      });
      const hotelId = booking.room.hotelId;

      if (supplyItem?.itemType === 'PRODUCT' && hotelItem.supplyItemId) {
        const delta = newQtyInt - oldQtyInt;
        if (delta !== 0) {
          if (delta > 0) {
            await ensureInventoryDeduct(
              hotelId,
              hotelItem.supplyItemId,
              delta,
              data.staffId ?? charge.staffId,
              `Booking charge update: ${supplyItem?.name ?? 'Item'}`,
              transaction,
              charge.id
            );
          } else {
            await ensureInventoryRestore(
              hotelId,
              hotelItem.supplyItemId,
              Math.abs(delta),
              data.staffId ?? charge.staffId,
              `Booking charge update (restore): ${supplyItem?.name ?? 'Item'}`,
              transaction,
              charge.id
            );
          }
        }
      }

      const bookingAfter = await recalculateBookingAmount(charge.bookingId, transaction, deltaAmount);

      await transaction.commit();

      const chargeReloaded = await this.getBookingChargeById(id);
      return { charge: chargeReloaded, booking: bookingAfter };
    } catch (error) {
      await rollbackIfNeeded(transaction);
      throw error;
    }
  }

  async deleteBookingCharge(id) {
    const transaction = await sequelize.transaction();
    try {
      const charge = await BookingCharge.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE
      });
      if (!charge) {
        throw new NotFoundError('Booking charge not found');
      }

      const hotelItem = await HotelItem.findByPk(charge.hotelItemId, {
        include: [{ model: SupplyItem, as: 'supplyItem', required: false }],
        transaction
      });

      const booking = await Booking.findByPk(charge.bookingId, {
        include: [{ model: Room, as: 'room' }],
        transaction,
        lock: transaction.LOCK.UPDATE
      });
      const hotelId = booking.room.hotelId;

      const supplyItem = hotelItem.supplyItem;
      if (supplyItem?.itemType === 'PRODUCT' && hotelItem.supplyItemId) {
        const qtyInt = Math.ceil(parseFloat(charge.quantity));
        await ensureInventoryRestore(
          hotelId,
          hotelItem.supplyItemId,
          qtyInt,
          charge.staffId,
          `Booking charge deleted: ${supplyItem?.name ?? 'Item'}`,
          transaction,
          charge.id
        );
      }

      await charge.destroy({ transaction });

      const bookingAfter = await recalculateBookingAmount(charge.bookingId, transaction, -Number(charge.amount));

      await transaction.commit();
      return { booking: bookingAfter };
    } catch (error) {
      await rollbackIfNeeded(transaction);
      throw error;
    }
  }

  async restoreBookingCharge(id) {
    const transaction = await sequelize.transaction();
    try {
      const charge = await BookingCharge.findByPk(id, {
        paranoid: false,
        transaction,
        lock: transaction.LOCK.UPDATE,
        include: [
          {
            model: HotelItem,
            as: 'hotelItem',
            include: [{ model: SupplyItem, as: 'supplyItem', required: false }]
          }
        ]
      });
      if (!charge) {
        throw new NotFoundError('Booking charge not found');
      }

      if (!charge.deletedAt) throw new BusinessRuleError('Dịch vụ chưa bị xóa');
      await charge.restore({ transaction });

      const hotelItem = charge.hotelItem;
      const supplyItem = hotelItem?.supplyItem;
      if (supplyItem?.itemType === 'PRODUCT' && hotelItem.supplyItemId) {
        const booking = await Booking.findByPk(charge.bookingId, {
          include: [{ model: Room, as: 'room' }],
          transaction,
          lock: transaction.LOCK.UPDATE
        });
        const hotelId = booking.room.hotelId;
        const qtyInt = Math.ceil(parseFloat(charge.quantity));
        await ensureInventoryDeduct(
          hotelId,
          hotelItem.supplyItemId,
          qtyInt,
          charge.staffId,
          `Booking charge restored: ${supplyItem?.name ?? 'Item'}`,
          transaction,
          charge.id
        );
      }

      const bookingAfter = await recalculateBookingAmount(charge.bookingId, transaction, Number(charge.amount));

      await transaction.commit();
      return charge;
    } catch (error) {
      await rollbackIfNeeded(transaction);
      throw error;
    }
  }

  async getStatistics() {
    const [totalCharges, totalAmount] = await Promise.all([
      BookingCharge.count(),
      BookingCharge.sum('amount')
    ]);

    return {
      totalCharges,
      totalAmount: totalAmount || 0
    };
  }
}

export default new BookingChargeService();
