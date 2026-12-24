import Role from '../roles/role.model.js';
import User from './user.model.js';
import { Op } from 'sequelize';
import bcrypt from 'bcrypt';
import HotelStaff from '../hotel-staff/hotel-staff.model.js';

class UserService {
  /**
   * Create new user
   * @param {Object} userData - User data
   * @returns {Promise<Object>} - Created user data
   */
  async createUser(userData) {
    const { fullName, email, password, phone, role_id } = userData;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      throw new Error('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
      phone: phone || null,
      role_id
    });

    const userResponse = user.toJSON();
    delete userResponse.password;
    return userResponse;
  }

  /**
   * Get all users with pagination and filters
   * @param {Object} filters - Filter options
   * @returns {Promise<Object>} - Users data with pagination
   */
  async getAllUsers(filters = {}, customersOnly = false) {
    const { page = 1, limit = 10, role_id, search, includeDeleted = false } = filters;
    const offset = (page - 1) * limit;

    const whereClause = {};

    if (role_id) whereClause.role_id = role_id;
    if (search) {
      whereClause[Op.or] = [
        { fullName: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { phone: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows: users } = await User.findAndCountAll({
      where: whereClause,
      include: [customersOnly
        ? { model: Role, as: 'role', attributes: [], required: true, where: { name: 'Customer' } }
        : { model: Role, as: 'role', required: false }],
      attributes: customersOnly ? ['id', 'fullName', 'email', 'phone'] : { exclude: ['password'] },
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['updatedAt', 'DESC']],
      paranoid: customersOnly || ![true, 'true'].includes(includeDeleted)
    });

    return {
      items: users,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    };
  }

  /**
   * Get user by ID
   * @param {string} id - User ID
   * @returns {Promise<Object|null>} - User data or null if not found
   */
  async getUserById(id) {
    const user = await User.findByPk(id, {
      attributes: { exclude: ['password'] },
      include: [
        { model: Role, as: 'role', required: false },
        { model: HotelStaff, as: 'hotelStaffPositions', required: false }
      ]
    });
    return user;
  }

  /**
   * Update user by ID
   * @param {string} id - User ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} - Updated user data
   */
  async updateUser(id, updateData) {
    // Remove sensitive fields
    delete updateData.password;
    delete updateData.id;
    delete updateData.createdAt;
    delete updateData.updatedAt;

    const user = await User.findByPk(id);
    if (!user) {
      throw new Error('User not found');
    }

    await user.update(updateData);

    const updatedUser = user.toJSON();
    delete updatedUser.password;

    return updatedUser;
  }

  /**
   * Delete user by ID
   * @param {string} id - User ID
   * @param {string} currentUserId - Current user ID (for validation)
   * @returns {Promise<boolean>} - Success status
   */
  async deleteUser(id, currentUserId) {
    const user = await User.findByPk(id);
    if (!user) {
      throw new Error('User not found');
    }

    // Prevent self-deletion
    if (currentUserId === id) {
      throw new Error('Cannot delete your own account');
    }

    await user.destroy();
    return true;
  }

  async getStatistics() {
    const [totalUsers, usersWithRole, usersWithoutRole] = await Promise.all([
      User.count(),
      User.count({ where: { role_id: { [Op.ne]: null } } }),
      User.count({ where: { role_id: null } })
    ]);

    return {
      totalUsers,
      usersWithRole,
      usersWithoutRole
    };
  }
}

export default new UserService();
