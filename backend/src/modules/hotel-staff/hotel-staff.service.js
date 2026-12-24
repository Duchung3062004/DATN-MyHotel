import HotelStaff from './hotel-staff.model.js';
import User from '../users/user.model.js';
import Hotel from '../hotels/hotel.model.js';
import { Op } from 'sequelize';

class HotelStaffService {
  async getAllHotelStaffs(filters = {}) {
    const { page = 1, limit = 10, search, hotelId, userId, isActive, includeDeleted = false } = filters;
    const offset = (page - 1) * limit;

    const whereClause = {};

    if (hotelId) whereClause.hotelId = hotelId;
    if (userId) whereClause.userId = userId;
    if (isActive !== undefined) {
      whereClause.isActive = isActive === 'true' || isActive === true;
    }
    if (search) {
      whereClause[Op.or] = [
        { '$user.fullName$': { [Op.like]: `%${search}%` } },
        { '$user.email$': { [Op.like]: `%${search}%` } },
        { '$hotel.name$': { [Op.like]: `%${search}%` } },
        { position: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await HotelStaff.findAndCountAll({
      where: whereClause,
      include: [
        { model: User, as: 'user', attributes: ['id', 'fullName', 'email', 'phone'] },
        { model: Hotel, as: 'hotel', attributes: ['id', 'name'] }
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

  async getHotelStaffById(id, includeDeleted = false) {
    return await HotelStaff.findByPk(id, {
      paranoid: !includeDeleted
    });
  }

  async createHotelStaff({ hotelId, userId, position, hireDate, isActive = true }) {
    const user = await User.findByPk(userId, { include: ['role'] });
    if (user?.role?.name?.toLowerCase() !== 'staff' || !await Hotel.findByPk(hotelId)) {
      throw new Error('Vui lòng chọn nhân viên và khách sạn hợp lệ');
    }
    const previous = await HotelStaff.findOne({ where: { hotelId, userId }, paranoid: false });
    if (previous) {
      if (!previous.deletedAt) throw new Error('Nhân viên đã có phân công tại khách sạn này');
      return HotelStaff.sequelize.transaction(async transaction => {
        await previous.restore({ transaction });
        return previous.update({ position, hireDate, isActive }, { transaction });
      });
    }
    return HotelStaff.create({ hotelId, userId, position, hireDate, isActive });
  }

  async updateHotelStaff(id, data) {
    const hotelStaff = await HotelStaff.findByPk(id);
    if (!hotelStaff) {
      throw new Error('Hotel staff not found');
    }

    await hotelStaff.update(data, { fields: ['position', 'hireDate', 'isActive'] });
    return hotelStaff;
  }

  async deleteHotelStaff(id) {
    const hotelStaff = await HotelStaff.findByPk(id);
    if (!hotelStaff) {
      throw new Error('Hotel staff not found');
    }

    await hotelStaff.destroy();
    return true;
  }

  async restoreHotelStaff(id) {
    const hotelStaff = await HotelStaff.findByPk(id, { paranoid: false });
    if (!hotelStaff) {
      throw new Error('Hotel staff not found');
    }

    await hotelStaff.restore();
    return hotelStaff;
  }

  async getStatistics() {
    const [totalStaff, activeStaff] = await Promise.all([
      HotelStaff.count(),
      HotelStaff.count({ where: { isActive: true } })
    ]);

    return {
      totalStaff,
      activeStaff,
      inactiveStaff: totalStaff - activeStaff
    };
  }
}

export default new HotelStaffService();

