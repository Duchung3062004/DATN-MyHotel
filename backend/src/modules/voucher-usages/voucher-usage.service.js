import VoucherUsage from './voucher-usage.model.js';
import { Op } from 'sequelize';

class VoucherUsageService {
  async getAllVoucherUsages(filters = {}) {
    const { page = 1, limit = 10, voucherId, userId, bookingId, includeDeleted = false } = filters;
    const offset = (page - 1) * limit;

    const whereClause = {};

    if (voucherId) whereClause.voucherId = voucherId;
    if (userId) whereClause.userId = userId;
    if (bookingId) whereClause.bookingId = bookingId;

    const { count, rows } = await VoucherUsage.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['usedAt', 'DESC']],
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

  async getVoucherUsageById(id, includeDeleted = false) {
    return await VoucherUsage.findByPk(id, {
      paranoid: !includeDeleted
    });
  }

  async getUsageCountByVoucher(voucherId) {
    return await VoucherUsage.count({
      where: { voucherId }
    });
  }

  async getUsageCountByUserAndVoucher(userId, voucherId) {
    return await VoucherUsage.count({
      where: { userId, voucherId }
    });
  }

  async checkUserUsedVoucher(userId, voucherId) {
    const usage = await VoucherUsage.findOne({
      where: { userId, voucherId }
    });
    return !!usage;
  }

  async createVoucherUsage(data) {
    return await VoucherUsage.create(data);
  }

  async updateVoucherUsage(id, data) {
    const voucherUsage = await VoucherUsage.findByPk(id);
    if (!voucherUsage) {
      throw new Error('Voucher usage not found');
    }

    await voucherUsage.update(data);
    return voucherUsage;
  }

  async deleteVoucherUsage(id) {
    const voucherUsage = await VoucherUsage.findByPk(id);
    if (!voucherUsage) {
      throw new Error('Voucher usage not found');
    }

    await voucherUsage.destroy();
    return true;
  }

  async restoreVoucherUsage(id) {
    const voucherUsage = await VoucherUsage.findByPk(id, { paranoid: false });
    if (!voucherUsage) {
      throw new Error('Voucher usage not found');
    }

    await voucherUsage.restore();
    return voucherUsage;
  }

  async getStatistics() {
    const totalUsages = await VoucherUsage.count();

    return {
      totalUsages
    };
  }
}

export default new VoucherUsageService();
