import Hotel from '../hotels/hotel.model.js';
import Inventory from '../inventories/inventory.model.js';
import RoomImage from '../room-images/room-image.model.js';
import RoomType from '../room-types/room-type.model.js';
import SupplyItem from '../supply-items/supply-item.model.js';
import Voucher from '../vouchers/voucher.model.js';
import Booking from '../bookings/booking.model.js';
import Room from './room.model.js';
import { Op } from 'sequelize';
import { sequelize } from '../../config/sequelize.js';

class RoomService {
  normalizeRoomTakenError(error) {
    if (error?.name === 'SequelizeUniqueConstraintError') {
      const normalizedError = new Error('Room number already exists');
      normalizedError.code = 'ROOM_TAKEN';
      throw normalizedError;
    }
    throw error;
  }

  /**
   * Chỉ chặn trùng (hotelId + number) với phòng **chưa** xóa mềm (paranoid).
   */
  async assertActiveRoomNumberFree(hotelId, number, { excludeRoomId, transaction } = {}) {
    const where = { hotelId, number };
    if (excludeRoomId) {
      where.id = { [Op.ne]: excludeRoomId };
    }
    const taken = await Room.findOne({
      where,
      transaction,
      paranoid: true
    });
    if (taken) {
      const err = new Error('Room number already exists');
      err.code = 'ROOM_TAKEN';
      throw err;
    }
  }

  async getAllRooms(filters = {}) {
    const { page = 1, limit = 10, search = filters.number, hasBalcony, hotelId, typeId, status, includeDeleted = false, checkinDate, checkoutDate, floor, capacity, bedSingle, bedDouble } = filters;
    const offset = (page - 1) * limit;

    const whereClause = {};
    const include = [
      {
        model: RoomImage,
        as: 'images',
        separate: true
      },
      {
        model: RoomType,
        as: 'type'
      },
      {
        model: Hotel,
        as: 'hotel',
      }
    ];

    if (hotelId) whereClause.hotelId = hotelId;
    if (typeId) whereClause.typeId = typeId;
    if (status) whereClause.status = status;
    if (search) {
      whereClause[Op.or] = [
        { number: { [Op.like]: `%${search}%` } }
      ];
    }
    if (floor) whereClause.floor = floor;
    if (hasBalcony !== undefined) whereClause.hasBalcony = hasBalcony === true || hasBalcony === 'true';
    if (capacity) whereClause.capacity = { [Op.gte]: Number(capacity) };
    if (bedSingle) whereClause.bedSingle = bedSingle;
    if (bedDouble) whereClause.bedDouble = bedDouble;
    const hasDateFilter = Boolean(checkinDate && checkoutDate);

    if (hasDateFilter) {
      // Availability search should only consider rooms that are operational.
      if (!status) {
        whereClause.status = 'AVAILABLE';
      }

      include.push({
        model: Booking,
        as: 'bookings',
        attributes: [],
        required: false,
        where: {
          status: { [Op.in]: ['PENDING', 'CONFIRMED', 'CHECKED_IN'] },
          checkinDate: { [Op.lt]: new Date(checkoutDate) },
          checkoutDate: { [Op.gt]: new Date(checkinDate) }
        }
      });
      whereClause['$bookings.id$'] = { [Op.is]: null };
    }

    const countOptions = {
      where: whereClause,
      paranoid: !includeDeleted,
      distinct: true // ensures count is only of Room.id, not multiplied by includes
    };

    if (hasDateFilter) {
      countOptions.include = include.filter((item) => item.as === 'bookings');
    }

    const [count, rows] = await Promise.all([
      Room.count(countOptions),
      Room.findAll({
        where: whereClause,
        include,
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['createdAt', 'DESC'], ['id', 'ASC']],
        paranoid: !includeDeleted,
        subQuery: !hasDateFilter
      })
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

  async getRoomsWithBookings(filters = {}, hotelIds) {
    const {
      page = 1,
      limit = 10,
      hotelId,
      floor,
      search,
      status,
      capacity,
      bedSingle,
      bedDouble
    } = filters;
    const normalizedPage = parseInt(page, 10);
    const normalizedLimit = parseInt(limit, 10);
    const offset = (normalizedPage - 1) * normalizedLimit;

    const whereClause = {};
    if (hotelIds) {
      const allowed = hotelId ? hotelIds.filter(id => id.toLowerCase() === hotelId.toLowerCase()) : hotelIds;
      whereClause.hotelId = { [Op.in]: allowed };
    } else if (hotelId) {
      whereClause.hotelId = hotelId;
    }
    if (floor !== undefined) whereClause.floor = Number(floor);
    if (search) whereClause.number = { [Op.like]: `%${search}%` };
    if (status) whereClause.status = status;
    if (capacity !== undefined) whereClause.capacity = parseInt(capacity, 10);
    if (bedSingle !== undefined) whereClause.bedSingle = parseInt(bedSingle, 10);
    if (bedDouble !== undefined) whereClause.bedDouble = parseInt(bedDouble, 10);

    const now = new Date();

    const { count, rows } = await Room.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: RoomImage,
          as: 'images'
        },
        {
          model: RoomType,
          as: 'type'
        },
        {
          model: Hotel,
          as: 'hotel'
        },
        {
          model: Booking,
          as: 'bookings',
          required: false,
          where: {
            status: { [Op.in]: ['PENDING', 'CONFIRMED', 'CHECKED_IN'] },
            checkoutDate: { [Op.gte]: now }
          },
          separate: true,
          order: [['checkinDate', 'ASC']]
        }
      ],
      limit: normalizedLimit,
      offset,
      order: [['createdAt', 'DESC'], ['id', 'ASC']],
      distinct: true
    });

    return {
      items: rows,
      pagination: {
        currentPage: normalizedPage,
        totalPages: Math.ceil(count / normalizedLimit),
        totalItems: count,
        itemsPerPage: normalizedLimit
      }
    };
  }

  async getRoomById(id, includeDeleted = false) {

    const room = await Room.findByPk(id, {
      paranoid: !includeDeleted,
      include: [
        {
          model: RoomImage,
          as: 'images'
        },
        {
          model: RoomType,
          as: 'type'
        },
        {
          model: Hotel,
          as: 'hotel',
          include: [
            {
              model: Inventory,
              as: 'inventories',
              include: [
                {
                  model: SupplyItem,
                  as: 'supplyItem'
                }
              ]
            },
            {
              model: Voucher,
              as: 'vouchers'
            }
          ]
        },
        {
          model: Booking,
          as: 'bookings',
          required: false,
          attributes: ['id', 'status', 'checkinDate', 'checkoutDate'],
          where: { status: { [Op.in]: ['PENDING', 'CONFIRMED', 'CHECKED_IN'] } }
        }
      ],
    });
    return room;
  }

  async createRoom(data) {
    const { images, ...roomPayload } = data;
    const transaction = await sequelize.transaction();
    try {
      await this.assertActiveRoomNumberFree(roomPayload.hotelId, roomPayload.number, { transaction });
      const room = await Room.create(roomPayload, { transaction });

      if (Array.isArray(images) && images.length > 0) {
        const displayOrderKey = (img) => {
          const n = Number(img?.displayOrder);
          return Number.isFinite(n) ? n : 0;
        };
        const sorted = [...images].sort((a, b) => displayOrderKey(a) - displayOrderKey(b));

        for (let i = 0; i < sorted.length; i++) {
          const img = sorted[i];
          const displayOrder = Number.isFinite(Number(img.displayOrder))
            ? Number(img.displayOrder)
            : i;
          const isMain = Boolean(img.isMain);

          if (isMain) {
            await RoomImage.update(
              { isMain: false },
              { where: { roomId: room.id, isMain: true }, transaction }
            );
          }

          await RoomImage.create(
            {
              roomId: room.id,
              imageURL: img.imageURL.trim(),
              displayOrder,
              isMain
            },
            { transaction }
          );
        }
      }

      await transaction.commit();
      return await this.getRoomById(room.id);
    } catch (error) {
      await transaction.rollback();
      this.normalizeRoomTakenError(error);
    }
  }

  async updateRoom(id, data) {
    const room = await Room.findByPk(id);
    if (!room) {
      throw new Error('Room not found');
    }
    try {
      const nextHotelId = data.hotelId !== undefined ? data.hotelId : room.hotelId;
      const nextNumber = data.number !== undefined ? data.number : room.number;
      if (data.hotelId !== undefined || data.number !== undefined) {
        await this.assertActiveRoomNumberFree(nextHotelId, nextNumber, { excludeRoomId: room.id });
      }
      await room.update(data);
      return room;
    } catch (error) {
      this.normalizeRoomTakenError(error);
    }
  }

  async deleteRoom(id) {
    const room = await Room.findByPk(id);
    if (!room) {
      throw new Error('Room not found');
    }
    await room.destroy();
    return true;
  }

  async restoreRoom(id) {
    const room = await Room.findByPk(id, { paranoid: false });
    if (!room) {
      throw new Error('Room not found');
    }
    await this.assertActiveRoomNumberFree(room.hotelId, room.number, { excludeRoomId: room.id });
    await room.restore();
    return room;
  }

  async getStatistics(hotelIds) {
    const where = hotelIds ? { hotelId: hotelIds } : {};
    const [totalRooms, available, lock] = await Promise.all([
      Room.count({ where }),
      Room.count({ where: { ...where, status: 'AVAILABLE' } }),
      Room.count({ where: { ...where, status: 'LOCK' } })
    ]);

    return {
      totalRooms,
      roomsByStatus: { AVAILABLE: available, LOCK: lock }
    };
  }
}

export default new RoomService();

