import expenseVoucherService from './expense-voucher.service.js';

class ExpenseVoucherController {
  async getAllExpenseVouchers(req, res) {
    try {
      const filters = req.query;
      const result = await expenseVoucherService.getAllExpenseVouchers(filters);

      res.status(200).json({
        success: true,
        message: 'Expense vouchers retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get all expense vouchers error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve expense vouchers',
        code: 'GET_EXPENSE_VOUCHERS_FAILED'
      });
    }
  }

  async getExpenseVoucherById(req, res) {
    try {
      const { id } = req.params;
      const expenseVoucher = await expenseVoucherService.getExpenseVoucherById(id);

      if (!expenseVoucher) {
        return res.status(404).json({
          success: false,
          message: 'Expense voucher not found',
          code: 'EXPENSE_VOUCHER_NOT_FOUND'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Expense voucher retrieved successfully',
        data: { expenseVoucher }
      });
    } catch (error) {
      console.error('Get expense voucher by ID error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve expense voucher',
        code: 'GET_EXPENSE_VOUCHER_FAILED'
      });
    }
  }

  async createExpenseVoucher(req, res) {
    try {
      const expenseVoucher = await expenseVoucherService.createExpenseVoucher(req.body);

      res.status(201).json({
        success: true,
        message: 'Expense voucher created successfully',
        data: { expenseVoucher }
      });
    } catch (error) {
      console.error('Create expense voucher error:', error);

      res.status(400).json({
        success: false,
        message: error.message || 'Failed to create expense voucher',
        code: 'CREATE_EXPENSE_VOUCHER_FAILED'
      });
    }
  }

  async updateExpenseVoucher(req, res) {
    try {
      const { id } = req.params;
      const expenseVoucher = await expenseVoucherService.updateExpenseVoucher(id, req.body);

      res.status(200).json({
        success: true,
        message: 'Expense voucher updated successfully',
        data: { expenseVoucher }
      });
    } catch (error) {
      console.error('Update expense voucher error:', error);

      if (error.message === 'Expense voucher not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'EXPENSE_VOUCHER_NOT_FOUND'
        });
      }

      res.status(400).json({
        success: false,
        message: error.message || 'Failed to update expense voucher',
        code: 'UPDATE_EXPENSE_VOUCHER_FAILED'
      });
    }
  }

  async deleteExpenseVoucher(req, res) {
    try {
      const { id } = req.params;
      await expenseVoucherService.deleteExpenseVoucher(id);

      res.status(200).json({
        success: true,
        message: 'Expense voucher deleted successfully'
      });
    } catch (error) {
      console.error('Delete expense voucher error:', error);

      if (error.message === 'Expense voucher not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'EXPENSE_VOUCHER_NOT_FOUND'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to delete expense voucher',
        code: 'DELETE_EXPENSE_VOUCHER_FAILED'
      });
    }
  }

  async restoreExpenseVoucher(req, res) {
    try {
      const { id } = req.params;
      const expenseVoucher = await expenseVoucherService.restoreExpenseVoucher(id);

      res.status(200).json({
        success: true,
        message: 'Expense voucher restored successfully',
        data: { expenseVoucher }
      });
    } catch (error) {
      console.error('Restore expense voucher error:', error);

      if (error.message === 'Expense voucher not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'EXPENSE_VOUCHER_NOT_FOUND'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to restore expense voucher',
        code: 'RESTORE_EXPENSE_VOUCHER_FAILED'
      });
    }
  }

  async getStatistics(req, res) {
    try {
      const result = await expenseVoucherService.getStatistics();
      res.status(200).json({
        success: true,
        message: 'Expense voucher statistics retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get expense voucher statistics error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve expense voucher statistics',
        code: 'GET_STATISTICS_FAILED'
      });
    }
  }
}

export default new ExpenseVoucherController();

