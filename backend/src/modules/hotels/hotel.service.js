import Hotel from './hotel.model.js';
import { Op } from 'sequelize';
import RoomType from '../room-types/room-type.model.js';
import Room from '../rooms/room.model.js';
import RoomImage from '../room-images/room-image.model.js';
import HotelStaff from '../hotel-staff/hotel-staff.model.js';
import User from '../users/user.model.js';
import HotelItem from '../hotel-items/hotel-item.model.js';
import SupplyItem from '../supply-items/supply-item.model.js';
import Voucher from '../vouchers/voucher.model.js';
import Inventory from '../inventories/inventory.model.js';

class HotelService {
  async getAllHotels(filters = {}) {
    const { page = 1, limit = 10, search, includeDeleted = false, hasParking } = filters;
    const offset = (page - 1) * limit;

    const whereClause = {};

    if (hasParking) {
      whereClause.hasParking = hasParking;
    }

    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { address: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await Hotel.findAndCountAll({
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

  async getHotelById(id, includeDeleted = false) {
    return await Hotel.findByPk(id, {
      paranoid: !includeDeleted,
      include: [
        {
          model: Room,
          as: 'rooms',
          include: [
            {
              model: RoomImage,
              as: 'images'
            },
            {
              model: RoomType,
              as: 'type'
            },
          ]
        },
        // Hotel staff with user info
        // {
        //   model: HotelStaff,
        //   as: 'staff',
        //   include: [
        //     {
        //       model: User,
        //       as: 'user',
        //       attributes: ['id', 'fullName', 'email', 'phone']
        //     }
        //   ]
        // },
        // Hotel items (services/products)
        {
          model: HotelItem,
          as: 'hotelItems',
          include: [
            {
              model: SupplyItem,
              as: 'supplyItem'
            }
          ]
        },
        // Vouchers
        // {
        //   model: Voucher,
        //   as: 'vouchers'
        // },
        // Inventory
        // {
        //   model: Inventory,
        //   as: 'inventories',
        //   include: [
        //     {
        //       model: SupplyItem,
        //       as: 'supplyItem'
        //     }
        //   ]
        // }
      ]
    });
  }

  async createHotel(data) {
    return await Hotel.create(data);
  }

  async updateHotel(id, data) {
    const hotel = await Hotel.findByPk(id);
    if (!hotel) {
      throw new Error('Hotel not found');
    }

    await hotel.update(data);
    return hotel;
  }

  async deleteHotel(id) {
    const hotel = await Hotel.findByPk(id);
    if (!hotel) {
      throw new Error('Hotel not found');
    }

    await hotel.destroy();
    return true;
  }

  async restoreHotel(id) {
    const hotel = await Hotel.findByPk(id, { paranoid: false });
    if (!hotel) {
      throw new Error('Hotel not found');
    }

    await hotel.restore();
    return hotel;
  }

  async getStatistics() {
    const [totalHotels, hotelsWithParking] = await Promise.all([
      Hotel.count(),
      Hotel.count({ where: { hasParking: true } })
    ]);

    return {
      totalHotels,
      hotelsWithParking,
      hotelsWithoutParking: totalHotels - hotelsWithParking
    };
  }
}

export default new HotelService();
