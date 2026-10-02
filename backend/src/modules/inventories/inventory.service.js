import Hotel from '../hotels/hotel.model.js';
import InventoryTransaction from '../inventory-transactions/inventory-transaction.model.js';
import SupplyItem from '../supply-items/supply-item.model.js';
import Inventory from './inventory.model.js';
import { Op } from 'sequelize';

class InventoryService {
  async getAllInventories(filters = {}) {
    const { page = 1, limit = 10, search, hotelId, supplyItemId, includeDeleted = false } = filters;
    const offset = (page - 1) * limit;

    const whereClause = {};

    if (hotelId) whereClause.hotelId = hotelId;
    if (supplyItemId) whereClause.supplyItemId = supplyItemId;
    if (search) {
      whereClause[Op.or] = [
        { location: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await Inventory.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: SupplyItem,
          as: 'supplyItem',
        },
        {
          model: Hotel,
          as: 'hotel',
        },
      ],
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

  async getInventoryById(id, includeDeleted = false) {
    return await Inventory.findByPk(id, {
      paranoid: !includeDeleted,
      include: [
        {
          model: SupplyItem,
          as: 'supplyItem',
        },
        {
          model: Hotel,
          as: 'hotel',
        },
        {
          model: InventoryTransaction,
          as: 'inventoryTransactions',
        },
      ]
    });
  }

  async createInventory(data) {
    return await Inventory.create(data);
  }

  async updateInventory(id, data) {
    const inventory = await Inventory.findByPk(id);
    if (!inventory) {
      throw new Error('Inventory not found');
    }

    await inventory.update(data);
    return inventory;
  }

  async deleteInventory(id) {
    const inventory = await Inventory.findByPk(id);
    if (!inventory) {
      throw new Error('Inventory not found');
    }

    await inventory.destroy();
    return true;
  }

  async restoreInventory(id) {
    const inventory = await Inventory.findByPk(id, { paranoid: false });
    if (!inventory) {
      throw new Error('Inventory not found');
    }

    await inventory.restore();
    return inventory;
  }

  async getStatistics() {
    const [totalItems, totalQuantity] = await Promise.all([
      Inventory.count(),
      Inventory.sum('quantity')
    ]);

    return {
      totalItems,
      totalQuantity: totalQuantity || 0
    };
  }
}

export default new InventoryService();

