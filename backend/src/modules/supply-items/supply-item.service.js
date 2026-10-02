import SupplyItem from './supply-item.model.js';
import { Op, QueryTypes } from 'sequelize';

class SupplyItemService {
  async getAllSupplyItems(filters = {}) {
    const { page = 1, limit = 10, search, category, itemType, includeDeleted = false } = filters;
    const offset = (page - 1) * limit;

    const whereClause = {};

    if (category) whereClause.category = category;
    if (itemType) whereClause.itemType = itemType;
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { category: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await SupplyItem.findAndCountAll({
      where: whereClause,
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

  async getSelectList() {
    const sequelize = SupplyItem.sequelize;
    const [categoryRows, unitRows] = await Promise.all([
      sequelize.query(
        `SELECT DISTINCT category FROM supply_items
         WHERE deletedAt IS NULL AND category IS NOT NULL AND category <> ''
         ORDER BY category ASC`,
        { type: QueryTypes.SELECT }
      ),
      sequelize.query(
        `SELECT DISTINCT unit FROM supply_items WHERE deletedAt IS NULL ORDER BY unit ASC`,
        { type: QueryTypes.SELECT }
      )
    ]);

    return {
      categories: categoryRows.map((r) => r.category),
      units: unitRows.map((r) => r.unit)
    };
  }

  async getSupplyItemById(id, includeDeleted = false) {
    return await SupplyItem.findByPk(id, {
      paranoid: !includeDeleted
    });
  }

  async createSupplyItem(data) {
    return await SupplyItem.create(data);
  }

  async updateSupplyItem(id, data) {
    const supplyItem = await SupplyItem.findByPk(id);
    if (!supplyItem) {
      throw new Error('Supply item not found');
    }

    await supplyItem.update(data);
    return supplyItem;
  }

  async deleteSupplyItem(id) {
    const supplyItem = await SupplyItem.findByPk(id);
    if (!supplyItem) {
      throw new Error('Supply item not found');
    }

    await supplyItem.destroy();
    return true;
  }

  async restoreSupplyItem(id) {
    const supplyItem = await SupplyItem.findByPk(id, { paranoid: false });
    if (!supplyItem) {
      throw new Error('Supply item not found');
    }

    await supplyItem.restore();
    return supplyItem;
  }

  async getStatistics() {
    const totalItems = await SupplyItem.count();

    return {
      totalItems
    };
  }
}

export default new SupplyItemService();

