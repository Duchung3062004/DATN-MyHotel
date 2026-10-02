import Hotel from '../hotels/hotel.model.js';
import SupplyItem from '../supply-items/supply-item.model.js';
import User from '../users/user.model.js';
import Inventory from '../inventories/inventory.model.js';
import BookingCharge from '../booking-charges/booking-charge.model.js';
import InventoryTransaction from './inventory-transaction.model.js';
import { Op } from 'sequelize';
import { sequelize } from '../../config/sequelize.js';

class InventoryTransactionService {
  async getAllInventoryTransactions(filters = {}) {
    const {
      page = 1,
      limit = 10,
      search,
      hotelId,
      supplyItemId,
      inventoryId,
      transaction_type,
      includeDeleted = false
    } = filters;
    const offset = (page - 1) * limit;

    const whereClause = {};

    if (transaction_type) whereClause.transaction_type = transaction_type;
    if (search) {
      whereClause[Op.or] = [{ notes: { [Op.like]: `%${search}%` } }];
    }

    const needsInventoryFilter = !!(hotelId || supplyItemId || inventoryId);
    const inventoryWhere = {};
    if (inventoryId) inventoryWhere.id = inventoryId;
    if (hotelId) inventoryWhere.hotelId = hotelId;
    if (supplyItemId) inventoryWhere.supplyItemId = supplyItemId;

    const inventoryInclude = {
      model: Inventory,
      as: 'inventory',
      required: needsInventoryFilter,
      include: [
        { model: SupplyItem, as: 'supplyItem' },
        { model: Hotel, as: 'hotel' }
      ]
    };
    if (needsInventoryFilter) {
      inventoryInclude.where = inventoryWhere;
    }

    const { count, rows } = await InventoryTransaction.findAndCountAll({
      include: [
        inventoryInclude,
        { model: User, as: 'staff' },
        { model: BookingCharge, as: 'bookingCharge', required: false }
      ],
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['transaction_date', 'DESC']],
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

  async getInventoryTransactionById(id, includeDeleted = false) {
    return await InventoryTransaction.findByPk(id, {
      paranoid: !includeDeleted,
      include: [
        {
          model: Inventory,
          as: 'inventory',
          include: [
            { model: SupplyItem, as: 'supplyItem' },
            { model: Hotel, as: 'hotel' }
          ]
        },
        { model: User, as: 'staff' },
        { model: BookingCharge, as: 'bookingCharge', required: false }
      ]
    });
  }

  async createInventoryTransaction(data) {
    const { inventoryId, transaction_type, transaction_date, notes, staffId } = data;

    const quantity = parseInt(data.quantity, 10);
    if (!Number.isFinite(quantity) || quantity < 1) {
      throw new Error('Quantity must be a positive integer');
    }

    const dbTransaction = await sequelize.transaction();
    try {
      const inventory = await Inventory.findByPk(inventoryId, { transaction: dbTransaction });
      if (!inventory) {
        throw new Error('Inventory not found');
      }

      if (transaction_type === 'IN') {
        await inventory.increment('quantity', { by: quantity, transaction: dbTransaction });
      } else {
        const [updatedRows] = await Inventory.update(
          { quantity: sequelize.literal(`quantity - ${quantity}`) },
          {
            where: {
              id: inventoryId,
              quantity: { [Op.gte]: quantity }
            },
            transaction: dbTransaction
          }
        );
        if (updatedRows === 0) {
          throw new Error('Insufficient inventory');
        }
      }

      const inventoryTransaction = await InventoryTransaction.create(
        {
          inventoryId,
          quantity,
          transaction_type,
          transaction_date,
          notes,
          staffId,
          bookingChargeId: data.bookingChargeId || null
        },
        { transaction: dbTransaction }
      );

      await dbTransaction.commit();
      return inventoryTransaction;
    } catch (error) {
      await dbTransaction.rollback();
      throw error;
    }
  }

  async updateInventoryTransaction(id, data) {
    const dbTransaction = await sequelize.transaction();
    try {
      const transaction = await InventoryTransaction.findByPk(id, { transaction: dbTransaction });
      if (!transaction) {
        throw new Error('Inventory transaction not found');
      }

      const prevQty = parseInt(transaction.quantity, 10);
      const prevType = transaction.transaction_type;
      const nextQty =
        data.quantity === undefined ? prevQty : parseInt(data.quantity, 10);
      const nextType =
        data.transaction_type === undefined ? prevType : data.transaction_type;

      if (!Number.isFinite(nextQty) || nextQty < 1) {
        throw new Error('Quantity must be a positive integer');
      }
      if (nextType !== 'IN' && nextType !== 'OUT') {
        throw new Error('Transaction type must be IN or OUT');
      }

      const prevSigned = prevType === 'IN' ? prevQty : -prevQty;
      const nextSigned = nextType === 'IN' ? nextQty : -nextQty;
      const delta = nextSigned - prevSigned;

      if (delta !== 0) {
        const inventory = await Inventory.findByPk(transaction.inventoryId, {
          transaction: dbTransaction
        });
        if (!inventory) {
          throw new Error('Inventory not found');
        }

        if (delta > 0) {
          await inventory.increment('quantity', { by: delta, transaction: dbTransaction });
        } else {
          const decBy = -delta;
          const [updatedRows] = await Inventory.update(
            { quantity: sequelize.literal(`quantity - ${decBy}`) },
            {
              where: { id: transaction.inventoryId, quantity: { [Op.gte]: decBy } },
              transaction: dbTransaction
            }
          );
          if (updatedRows === 0) {
            throw new Error('Insufficient inventory');
          }
        }
      }

      const { inventoryId: _ignored, ...safe } = data;
      await transaction.update(
        { ...safe, quantity: nextQty, transaction_type: nextType },
        { transaction: dbTransaction }
      );

      await dbTransaction.commit();
      return transaction;
    } catch (error) {
      await dbTransaction.rollback();
      throw error;
    }
  }

  async deleteInventoryTransaction(id) {
    const dbTransaction = await sequelize.transaction();
    try {
      const invTx = await InventoryTransaction.findByPk(id, { transaction: dbTransaction });
      if (!invTx) {
        throw new Error('Inventory transaction not found');
      }

      const qty = parseInt(invTx.quantity, 10);
      const invId = invTx.inventoryId;

      if (invTx.transaction_type === 'IN') {
        const [updatedRows] = await Inventory.update(
          { quantity: sequelize.literal(`quantity - ${qty}`) },
          {
            where: { id: invId, quantity: { [Op.gte]: qty } },
            transaction: dbTransaction
          }
        );
        if (updatedRows === 0) {
          throw new Error('Insufficient inventory');
        }
      } else {
        const inventory = await Inventory.findByPk(invId, { transaction: dbTransaction });
        if (!inventory) {
          throw new Error('Inventory not found');
        }
        await inventory.increment('quantity', { by: qty, transaction: dbTransaction });
      }

      await invTx.destroy({ transaction: dbTransaction });
      await dbTransaction.commit();
      return true;
    } catch (error) {
      await dbTransaction.rollback();
      throw error;
    }
  }

  async restoreInventoryTransaction(id) {
    const transaction = await InventoryTransaction.findByPk(id, { paranoid: false });
    if (!transaction) {
      throw new Error('Inventory transaction not found');
    }

    await transaction.restore();
    return transaction;
  }

  async getStatistics() {
    const [totalTransactions, inCount, outCount, totalIn, totalOut] = await Promise.all([
      InventoryTransaction.count(),
      InventoryTransaction.count({ where: { transaction_type: 'IN' } }),
      InventoryTransaction.count({ where: { transaction_type: 'OUT' } }),
      InventoryTransaction.sum('quantity', { where: { transaction_type: 'IN' } }),
      InventoryTransaction.sum('quantity', { where: { transaction_type: 'OUT' } })
    ]);

    return {
      totalTransactions,
      transactionsByType: { IN: inCount, OUT: outCount },
      totalQuantityIn: totalIn || 0,
      totalQuantityOut: totalOut || 0
    };
  }
}

export default new InventoryTransactionService();
