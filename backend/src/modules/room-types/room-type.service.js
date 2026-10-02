import Hotel from '../hotels/hotel.model.js';
import Room from '../rooms/room.model.js';
import RoomType from './room-type.model.js';
import { Op } from 'sequelize';

class RoomTypeService {
  async getAllRoomTypes(filters = {}) {
    const { page = 1, limit = 10, search, hotelId, includeDeleted = false } = filters;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (hotelId) whereClause.hotelId = hotelId;
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }

    const include = [
      {
        model: Hotel,
        as: 'hotel',
        required: false
      }
    ];

    const { count, rows } = await RoomType.findAndCountAll({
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

  async getRoomTypeById(id, includeDeleted = false) {
    return await RoomType.findByPk(id, {
      paranoid: !includeDeleted,
      include: [
        {
          model: Hotel,
          as: 'hotel'
        },
        {
          model: Room,
          as: 'rooms'
        }
      ]
    });
  }

  async createRoomType(data) {
    return await RoomType.create(data);
  }

  async updateRoomType(id, data) {
    const roomType = await RoomType.findByPk(id);
    if (!roomType) {
      throw new Error('Room type not found');
    }
    await roomType.update(data);
    return roomType;
  }

  async deleteRoomType(id) {
    const roomType = await RoomType.findByPk(id);
    if (!roomType) {
      throw new Error('Room type not found');
    }
    await roomType.destroy();
    return true;
  }

  async restoreRoomType(id) {
    const roomType = await RoomType.findByPk(id, { paranoid: false });
    if (!roomType) {
      throw new Error('Room type not found');
    }
    await roomType.restore();
    return roomType;
  }

  async getStatistics() {
    const [totalRoomTypes, avgPrice, minPrice, maxPrice] = await Promise.all([
      RoomType.count(),
      RoomType.aggregate('pricePerNight', 'avg'),
      RoomType.min('pricePerNight'),
      RoomType.max('pricePerNight')
    ]);

    return {
      totalRoomTypes,
      avgPricePerNight: parseFloat(avgPrice) || 0,
      minPricePerNight: parseFloat(minPrice) || 0,
      maxPricePerNight: parseFloat(maxPrice) || 0
    };
  }
}

export default new RoomTypeService();

