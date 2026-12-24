import voucherService from './voucher.service.js';

class VoucherController {
  async getAllVouchers(req, res) {
    try {
      const filters = { ...req.query };
      const admin = req.user.role?.name?.toLowerCase() === 'admin';
      if (!admin) {
        filters.isActive = true;
        filters.includeDeleted = false;
      }
      const result = await voucherService.getAllVouchers(filters);
      if (!admin) result.items = result.items.map(item => {
        const data = item.toJSON();
        delete data.usages;
        return data;
      });

      res.status(200).json({
        success: true,
        message: 'Vouchers retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get all vouchers error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve vouchers',
        code: 'GET_VOUCHERS_FAILED'
      });
    }
  }

  async selectVouchers(req, res) {
    try {
      const { userId, hotelId } = req.query;
      const vouchers = await voucherService.getSelectableVouchers({
        userId: req.user.role?.name?.toLowerCase() === 'customer' ? req.user.id : userId,
        hotelId
      });

      res.status(200).json({
        success: true,
        message: 'Selectable vouchers retrieved successfully',
        data: { vouchers }
      });
    } catch (error) {
      console.error('Select vouchers error:', error);

      res.status(500).json({
        success: false,
        message: error.message || 'Failed to retrieve selectable vouchers',
        code: 'SELECT_VOUCHERS_FAILED'
      });
    }
  }

  async getVoucherById(req, res) {
    try {
      const { id } = req.params;
      const voucher = await voucherService.getVoucherById(id);

      if (!voucher) {
        return res.status(404).json({
          success: false,
          message: 'Voucher not found',
          code: 'VOUCHER_NOT_FOUND'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Voucher retrieved successfully',
        data: { voucher }
      });
    } catch (error) {
      console.error('Get voucher by ID error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve voucher',
        code: 'GET_VOUCHER_FAILED'
      });
    }
  }

  async createVoucher(req, res) {
    try {
      const voucher = await voucherService.createVoucher(req.body);

      res.status(201).json({
        success: true,
        message: 'Voucher created successfully',
        data: { voucher }
      });
    } catch (error) {
      console.error('Create voucher error:', error);

      res.status(400).json({
        success: false,
        message: error.message || 'Failed to create voucher',
        code: 'CREATE_VOUCHER_FAILED'
      });
    }
  }

  async updateVoucher(req, res) {
    try {
      const { id } = req.params;
      const voucher = await voucherService.updateVoucher(id, req.body);

      res.status(200).json({
        success: true,
        message: 'Voucher updated successfully',
        data: { voucher }
      });
    } catch (error) {
      console.error('Update voucher error:', error);

      if (error.message === 'Voucher not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'VOUCHER_NOT_FOUND'
        });
      }

      res.status(400).json({
        success: false,
        message: error.message || 'Failed to update voucher',
        code: 'UPDATE_VOUCHER_FAILED'
      });
    }
  }

  async deleteVoucher(req, res) {
    try {
      const { id } = req.params;
      await voucherService.deleteVoucher(id);

      res.status(200).json({
        success: true,
        message: 'Voucher deleted successfully'
      });
    } catch (error) {
      console.error('Delete voucher error:', error);

      if (error.message === 'Voucher not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'VOUCHER_NOT_FOUND'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to delete voucher',
        code: 'DELETE_VOUCHER_FAILED'
      });
    }
  }

  async restoreVoucher(req, res) {
    try {
      const { id } = req.params;
      const voucher = await voucherService.restoreVoucher(id);

      res.status(200).json({
        success: true,
        message: 'Voucher restored successfully',
        data: { voucher }
      });
    } catch (error) {
      console.error('Restore voucher error:', error);

      if (error.message === 'Voucher not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'VOUCHER_NOT_FOUND'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to restore voucher',
        code: 'RESTORE_VOUCHER_FAILED'
      });
    }
  }

  async applyVoucher(req, res) {
    try {
      const { bookingId } = req.params;
      const { voucherCode } = req.body;
      const userId = req.user.id;

      const booking = await voucherService.applyVoucherToBooking(bookingId, voucherCode, userId);

      res.status(200).json({
        success: true,
        message: 'Voucher applied successfully',
        data: { booking }
      });
    } catch (error) {
      console.error('Apply voucher error:', error);

      res.status(400).json({
        success: false,
        message: error.message || 'Failed to apply voucher',
        code: 'APPLY_VOUCHER_FAILED'
      });
    }
  }

  async removeVoucher(req, res) {
    try {
      const { bookingId } = req.params;
      const booking = await voucherService.removeVoucherFromBooking(bookingId);

      res.status(200).json({
        success: true,
        message: 'Voucher removed successfully',
        data: { booking }
      });
    } catch (error) {
      console.error('Remove voucher error:', error);

      res.status(400).json({
        success: false,
        message: error.message || 'Failed to remove voucher',
        code: 'REMOVE_VOUCHER_FAILED'
      });
    }
  }

  async getStatistics(req, res) {
    try {
      const result = await voucherService.getStatistics();
      res.status(200).json({
        success: true,
        message: 'Voucher statistics retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get voucher statistics error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve voucher statistics',
        code: 'GET_STATISTICS_FAILED'
      });
    }
  }
}

export default new VoucherController();

