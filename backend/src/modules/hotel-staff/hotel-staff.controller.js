import hotelStaffService from './hotel-staff.service.js';

class HotelStaffController {
  async getAllHotelStaffs(req, res) {
    try {
      const filters = req.query;
      const result = await hotelStaffService.getAllHotelStaffs(filters);

      res.status(200).json({
        success: true,
        message: 'Hotel staffs retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get all hotel staffs error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve hotel staffs',
        code: 'GET_HOTEL_STAFFS_FAILED'
      });
    }
  }

  async getHotelStaffById(req, res) {
    try {
      const { id } = req.params;
      const hotelStaff = await hotelStaffService.getHotelStaffById(id);

      if (!hotelStaff) {
        return res.status(404).json({
          success: false,
          message: 'Hotel staff not found',
          code: 'HOTEL_STAFF_NOT_FOUND'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Hotel staff retrieved successfully',
        data: { hotelStaff }
      });
    } catch (error) {
      console.error('Get hotel staff by ID error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve hotel staff',
        code: 'GET_HOTEL_STAFF_FAILED'
      });
    }
  }

  async createHotelStaff(req, res) {
    try {
      const hotelStaff = await hotelStaffService.createHotelStaff(req.body);

      res.status(201).json({
        success: true,
        message: 'Hotel staff created successfully',
        data: { hotelStaff }
      });
    } catch (error) {
      console.error('Create hotel staff error:', error);

      res.status(400).json({
        success: false,
        message: error.message || 'Failed to create hotel staff',
        code: 'CREATE_HOTEL_STAFF_FAILED'
      });
    }
  }

  async updateHotelStaff(req, res) {
    try {
      const { id } = req.params;
      const hotelStaff = await hotelStaffService.updateHotelStaff(id, req.body);

      res.status(200).json({
        success: true,
        message: 'Hotel staff updated successfully',
        data: { hotelStaff }
      });
    } catch (error) {
      console.error('Update hotel staff error:', error);

      if (error.message === 'Hotel staff not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'HOTEL_STAFF_NOT_FOUND'
        });
      }

      res.status(400).json({
        success: false,
        message: error.message || 'Failed to update hotel staff',
        code: 'UPDATE_HOTEL_STAFF_FAILED'
      });
    }
  }

  async deleteHotelStaff(req, res) {
    try {
      const { id } = req.params;
      await hotelStaffService.deleteHotelStaff(id);

      res.status(200).json({
        success: true,
        message: 'Hotel staff deleted successfully'
      });
    } catch (error) {
      console.error('Delete hotel staff error:', error);

      if (error.message === 'Hotel staff not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'HOTEL_STAFF_NOT_FOUND'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to delete hotel staff',
        code: 'DELETE_HOTEL_STAFF_FAILED'
      });
    }
  }

  async restoreHotelStaff(req, res) {
    try {
      const { id } = req.params;
      const hotelStaff = await hotelStaffService.restoreHotelStaff(id);

      res.status(200).json({
        success: true,
        message: 'Hotel staff restored successfully',
        data: { hotelStaff }
      });
    } catch (error) {
      console.error('Restore hotel staff error:', error);

      if (error.message === 'Hotel staff not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'HOTEL_STAFF_NOT_FOUND'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to restore hotel staff',
        code: 'RESTORE_HOTEL_STAFF_FAILED'
      });
    }
  }

  async getStatistics(req, res) {
    try {
      const result = await hotelStaffService.getStatistics();
      res.status(200).json({
        success: true,
        message: 'Hotel staff statistics retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get hotel staff statistics error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve hotel staff statistics',
        code: 'GET_STATISTICS_FAILED'
      });
    }
  }
}

export default new HotelStaffController();

