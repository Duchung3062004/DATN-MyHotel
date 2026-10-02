import Role from './role.model.js';
import User from '../users/user.model.js';
import { Op, fn, col } from 'sequelize';

class RoleService {
  async getAllRoles(filters = {}) {
    const { page = 1, limit = 10, search, isActive, includeDeleted = false } = filters;
    const offset = (page - 1) * limit;

    const whereClause = {};

    if (isActive !== undefined) {
      whereClause.isActive = isActive === 'true' || isActive === true;
    }
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await Role.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
      paranoid: !includeDeleted
    });

    let items = rows;
    if (rows.length > 0) {
      const roleIds = rows.map((r) => r.id);
      const userCounts = await User.findAll({
        attributes: [
          'role_id',
          [fn('COUNT', col('id')), 'userCount']
        ],
        where: { role_id: { [Op.in]: roleIds } },
        group: ['role_id'],
        raw: true
      });
      const countByRoleId = new Map(
        userCounts.map((row) => [row.role_id, Number(row.userCount)])
      );
      items = rows.map((role) => ({
        ...role.get({ plain: true }),
        userCount: countByRoleId.get(role.id) ?? 0
      }));
    }

    return {
      items,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    };
  }

  async getRoleById(id, includeDeleted = false) {
    return await Role.findByPk(id, {
      paranoid: !includeDeleted
    });
  }

  async createRole(data) {
    return await Role.create(data);
  }

  async updateRole(id, data) {
    const role = await Role.findByPk(id);
    if (!role) {
      throw new Error('Role not found');
    }

    await role.update(data);
    return role;
  }

  async deleteRole(id) {
    const role = await Role.findByPk(id);
    if (!role) {
      throw new Error('Role not found');
    }

    await role.destroy();
    return true;
  }

  async restoreRole(id) {
    const role = await Role.findByPk(id, { paranoid: false });
    if (!role) {
      throw new Error('Role not found');
    }

    await role.restore();
    return role;
  }

  async getStatistics() {
    const [totalRoles, activeRoles] = await Promise.all([
      Role.count(),
      Role.count({ where: { isActive: true } })
    ]);

    return {
      totalRoles,
      activeRoles,
      inactiveRoles: totalRoles - activeRoles
    };
  }
}

export default new RoleService();

