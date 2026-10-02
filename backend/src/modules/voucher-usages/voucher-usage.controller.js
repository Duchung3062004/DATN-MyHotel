import voucherUsageService from './voucher-usage.service.js';

class VoucherUsageController {
  async getAllVoucherUsages(req, res) {
    try {
      const filters = req.query;
      const result = await voucherUsageService.getAllVoucherUsages(filters);

      res.status(200).json({
        success: true,
        message: 'Voucher usages retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get all voucher usages error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve voucher usages',
        code: 'GET_VOUCHER_USAGES_FAILED'
      });
    }
  }

  async getVoucherUsageById(req, res) {
    try {
      const { id } = req.params;
      const voucherUsage = await voucherUsageService.getVoucherUsageById(id);

      if (!voucherUsage) {
        return res.status(404).json({
          success: false,
          message: 'Voucher usage not found',
          code: 'VOUCHER_USAGE_NOT_FOUND'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Voucher usage retrieved successfully',
        data: { voucherUsage }
      });
    } catch (error) {
      console.error('Get voucher usage by ID error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve voucher usage',
        code: 'GET_VOUCHER_USAGE_FAILED'
      });
    }
  }

  async getUsageCountByVoucher(req, res) {
    try {
      const { voucherId } = req.params;
      const count = await voucherUsageService.getUsageCountByVoucher(voucherId);

      res.status(200).json({
        success: true,
        message: 'Usage count retrieved successfully',
        data: { usageCount: count }
      });
    } catch (error) {
      console.error('Get usage count error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve usage count',
        code: 'GET_USAGE_COUNT_FAILED'
      });
    }
  }

  async checkUserUsedVoucher(req, res) {
    try {
      const { userId, voucherId } = req.params;
      const hasUsed = await voucherUsageService.checkUserUsedVoucher(userId, voucherId);

      res.status(200).json({
        success: true,
        message: 'Check completed successfully',
        data: { hasUsed }
      });
    } catch (error) {
      console.error('Check user used voucher error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to check voucher usage',
        code: 'CHECK_VOUCHER_USAGE_FAILED'
      });
    }
  }

  async createVoucherUsage(req, res) {
    try {
      const voucherUsage = await voucherUsageService.createVoucherUsage(req.body);

      res.status(201).json({
        success: true,
        message: 'Voucher usage created successfully',
        data: { voucherUsage }
      });
    } catch (error) {
      console.error('Create voucher usage error:', error);

      res.status(400).json({
        success: false,
        message: error.message || 'Failed to create voucher usage',
        code: 'CREATE_VOUCHER_USAGE_FAILED'
      });
    }
  }

  async updateVoucherUsage(req, res) {
    try {
      const { id } = req.params;
      const voucherUsage = await voucherUsageService.updateVoucherUsage(id, req.body);

      res.status(200).json({
        success: true,
        message: 'Voucher usage updated successfully',
        data: { voucherUsage }
      });
    } catch (error) {
      console.error('Update voucher usage error:', error);

      if (error.message === 'Voucher usage not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'VOUCHER_USAGE_NOT_FOUND'
        });
      }

      res.status(400).json({
        success: false,
        message: error.message || 'Failed to update voucher usage',
        code: 'UPDATE_VOUCHER_USAGE_FAILED'
      });
    }
  }

  async deleteVoucherUsage(req, res) {
    try {
      const { id } = req.params;
      await voucherUsageService.deleteVoucherUsage(id);

      res.status(200).json({
        success: true,
        message: 'Voucher usage deleted successfully'
      });
    } catch (error) {
      console.error('Delete voucher usage error:', error);

      if (error.message === 'Voucher usage not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'VOUCHER_USAGE_NOT_FOUND'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to delete voucher usage',
        code: 'DELETE_VOUCHER_USAGE_FAILED'
      });
    }
  }

  async restoreVoucherUsage(req, res) {
    try {
      const { id } = req.params;
      const voucherUsage = await voucherUsageService.restoreVoucherUsage(id);

      res.status(200).json({
        success: true,
        message: 'Voucher usage restored successfully',
        data: { voucherUsage }
      });
    } catch (error) {
      console.error('Restore voucher usage error:', error);

      if (error.message === 'Voucher usage not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'VOUCHER_USAGE_NOT_FOUND'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to restore voucher usage',
        code: 'RESTORE_VOUCHER_USAGE_FAILED'
      });
    }
  }

  async getStatistics(req, res) {
    try {
      const result = await voucherUsageService.getStatistics();
      res.status(200).json({
        success: true,
        message: 'Voucher usage statistics retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get voucher usage statistics error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve voucher usage statistics',
        code: 'GET_STATISTICS_FAILED'
      });
    }
  }
}

export default new VoucherUsageController();
