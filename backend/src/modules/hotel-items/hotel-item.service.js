import Hotel from '../hotels/hotel.model.js';
import SupplyItem from '../supply-items/supply-item.model.js';
import HotelItem from './hotel-item.model.js';
import { Op } from 'sequelize';

class HotelItemService {
  async getAllHotelItems(filters = {}) {
    const { page = 1, limit = 10, search, hotelId, itemType, isActive, includeDeleted = false } = filters;
    const offset = (page - 1) * limit;

    const whereClause = {};

    if (hotelId) whereClause.hotelId = hotelId;
    if (isActive !== undefined) {
      whereClause.isActive = isActive === 'true' || isActive === true;
    }
    if (search) {
      whereClause[Op.or] = [
        { '$supplyItem.name$': { [Op.like]: `%${search}%` } }
      ];
    }

    const supplyRequired = Boolean(itemType || search);
    const supplyItemInclude = {
      model: SupplyItem,
      as: 'supplyItem',
      required: supplyRequired,
      ...(itemType ? { where: { itemType } } : {})
    };

    const include = [
      {
        model: Hotel,
        as: 'hotel',
        required: false
      },
      supplyItemInclude
    ];

    // Split count / findAll: findAndCountAll with distinct + include + subQuery:true breaks
    // MySQL sql_mode=ONLY_FULL_GROUP_BY (invalid COUNT subquery). subQuery:false + col on count is stable.
    const countOptions = {
      where: whereClause,
      include,
      distinct: true,
      col: 'id',
      paranoid: !includeDeleted,
      subQuery: false
    };
    const listOptions = {
      where: whereClause,
      include,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
      paranoid: !includeDeleted,
      subQuery: false
    };
    const [count, rows] = await Promise.all([
      HotelItem.count(countOptions),
      HotelItem.findAll(listOptions)
    ]);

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

  async getHotelItemById(id, includeDeleted = false) {
    return await HotelItem.findByPk(id, {
      paranoid: !includeDeleted,
      include: [
        { model: Hotel, as: 'hotel', required: false },
        { model: SupplyItem, as: 'supplyItem', required: false }
      ]
    });
  }

  async createHotelItem(data) {
    const supply = await SupplyItem.findByPk(data.supplyItemId);
    if (!supply) {
      throw new Error('Supply item not found');
    }
    const dup = await HotelItem.findOne({
      where: {
        hotelId: data.hotelId,
        supplyItemId: data.supplyItemId
      }
    });
    if (dup) {
      throw new Error('This supply item is already linked for this hotel');
    }
    return await HotelItem.create(data);
  }

  async updateHotelItem(id, data) {
    const hotelItem = await HotelItem.findByPk(id);
    if (!hotelItem) {
      throw new Error('Hotel item not found');
    }

    if (data.supplyItemId !== undefined) {
      const supply = await SupplyItem.findByPk(data.supplyItemId);
      if (!supply) {
        throw new Error('Supply item not found');
      }
    }

    const nextHotelId = data.hotelId !== undefined ? data.hotelId : hotelItem.hotelId;
    const nextSupplyId = data.supplyItemId !== undefined ? data.supplyItemId : hotelItem.supplyItemId;

    if (data.hotelId !== undefined || data.supplyItemId !== undefined) {
      const dup = await HotelItem.findOne({
        where: {
          hotelId: nextHotelId,
          supplyItemId: nextSupplyId,
          id: { [Op.ne]: id }
        }
      });
      if (dup) {
        throw new Error('This supply item is already linked for this hotel');
      }
    }

    await hotelItem.update(data);
    return hotelItem;
  }

  async deleteHotelItem(id) {
    const hotelItem = await HotelItem.findByPk(id);
    if (!hotelItem) {
      throw new Error('Hotel item not found');
    }

    await hotelItem.destroy();
    return true;
  }

  async restoreHotelItem(id) {
    const hotelItem = await HotelItem.findByPk(id, { paranoid: false });
    if (!hotelItem) {
      throw new Error('Hotel item not found');
    }

    await hotelItem.restore();
    return hotelItem;
  }

  async getStatistics() {
    const [totalItems, activeItems, product, service, fee] = await Promise.all([
      HotelItem.count(),
      HotelItem.count({ where: { isActive: true } }),
      HotelItem.count({
        include: [{ model: SupplyItem, as: 'supplyItem', required: true, where: { itemType: 'PRODUCT' } }],
        distinct: true
      }),
      HotelItem.count({
        include: [{ model: SupplyItem, as: 'supplyItem', required: true, where: { itemType: 'SERVICE' } }],
        distinct: true
      }),
      HotelItem.count({
        include: [{ model: SupplyItem, as: 'supplyItem', required: true, where: { itemType: 'FEE' } }],
        distinct: true
      })
    ]);

    return {
      totalItems,
      activeItems,
      inactiveItems: totalItems - activeItems,
      itemsByType: { PRODUCT: product, SERVICE: service, FEE: fee }
    };
  }
}

export default new HotelItemService();
