import ExpenseVoucher from './expense-voucher.model.js';
import { Op } from 'sequelize';

class ExpenseVoucherService {
  async getAllExpenseVouchers(filters = {}) {
    const { page = 1, limit = 10, search, hotelId, staffId, includeDeleted = false } = filters;
    const offset = (page - 1) * limit;

    const whereClause = {};

    if (hotelId) whereClause.hotelId = hotelId;
    if (staffId) whereClause.staffId = staffId;
    if (search) {
      whereClause[Op.or] = [
        { description: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await ExpenseVoucher.findAndCountAll({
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

  async getExpenseVoucherById(id, includeDeleted = false) {
    return await ExpenseVoucher.findByPk(id, {
      paranoid: !includeDeleted
    });
  }

  async createExpenseVoucher(data) {
    return await ExpenseVoucher.create(data);
  }

  async updateExpenseVoucher(id, data) {
    const expenseVoucher = await ExpenseVoucher.findByPk(id);
    if (!expenseVoucher) {
      throw new Error('Expense voucher not found');
    }

    await expenseVoucher.update(data);
    return expenseVoucher;
  }

  async deleteExpenseVoucher(id) {
    const expenseVoucher = await ExpenseVoucher.findByPk(id);
    if (!expenseVoucher) {
      throw new Error('Expense voucher not found');
    }

    await expenseVoucher.destroy();
    return true;
  }

  async restoreExpenseVoucher(id) {
    const expenseVoucher = await ExpenseVoucher.findByPk(id, { paranoid: false });
    if (!expenseVoucher) {
      throw new Error('Expense voucher not found');
    }

    await expenseVoucher.restore();
    return expenseVoucher;
  }

  async getStatistics() {
    const [totalExpenseVouchers, totalAmount] = await Promise.all([
      ExpenseVoucher.count(),
      ExpenseVoucher.sum('amount')
    ]);

    return {
      totalExpenseVouchers,
      totalAmount: totalAmount || 0
    };
  }
}

export default new ExpenseVoucherService();

