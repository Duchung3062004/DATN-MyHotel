import hotelService from './hotel.service.js';

class HotelController {
  async getAllHotels(req, res) {
    try {
      const filters = req.query;
      const result = await hotelService.getAllHotels(filters);

      res.status(200).json({
        success: true,
        message: 'Hotels retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get all hotels error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve hotels',
        code: 'GET_HOTELS_FAILED'
      });
    }
  }

  async getHotelById(req, res) {
    try {
      const { id } = req.params;
      const hotel = await hotelService.getHotelById(id);

      if (!hotel) {
        return res.status(404).json({
          success: false,
          message: 'Hotel not found',
          code: 'HOTEL_NOT_FOUND'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Hotel retrieved successfully',
        data: { hotel }
      });
    } catch (error) {
      console.error('Get hotel by ID error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve hotel',
        code: 'GET_HOTEL_FAILED'
      });
    }
  }

  async createHotel(req, res) {
    try {
      const hotel = await hotelService.createHotel(req.body);

      res.status(201).json({
        success: true,
        message: 'Hotel created successfully',
        data: { hotel }
      });
    } catch (error) {
      console.error('Create hotel error:', error);

      res.status(400).json({
        success: false,
        message: error.message || 'Failed to create hotel',
        code: 'CREATE_HOTEL_FAILED'
      });
    }
  }

  async updateHotel(req, res) {
    try {
      const { id } = req.params;
      const hotel = await hotelService.updateHotel(id, req.body);

      res.status(200).json({
        success: true,
        message: 'Hotel updated successfully',
        data: { hotel }
      });
    } catch (error) {
      console.error('Update hotel error:', error);

      if (error.message === 'Hotel not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'HOTEL_NOT_FOUND'
        });
      }

      res.status(400).json({
        success: false,
        message: error.message || 'Failed to update hotel',
        code: 'UPDATE_HOTEL_FAILED'
      });
    }
  }

  async deleteHotel(req, res) {
    try {
      const { id } = req.params;
      await hotelService.deleteHotel(id);

      res.status(200).json({
        success: true,
        message: 'Hotel deleted successfully'
      });
    } catch (error) {
      console.error('Delete hotel error:', error);

      if (error.message === 'Hotel not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'HOTEL_NOT_FOUND'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to delete hotel',
        code: 'DELETE_HOTEL_FAILED'
      });
    }
  }

  async restoreHotel(req, res) {
    try {
      const { id } = req.params;
      const hotel = await hotelService.restoreHotel(id);

      res.status(200).json({
        success: true,
        message: 'Hotel restored successfully',
        data: { hotel }
      });
    } catch (error) {
      console.error('Restore hotel error:', error);

      if (error.message === 'Hotel not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'HOTEL_NOT_FOUND'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to restore hotel',
        code: 'RESTORE_HOTEL_FAILED'
      });
    }
  }

  async getStatistics(req, res) {
    try {
      const result = await hotelService.getStatistics();
      res.status(200).json({
        success: true,
        message: 'Hotel statistics retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get hotel statistics error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve hotel statistics',
        code: 'GET_STATISTICS_FAILED'
      });
    }
  }
}

export default new HotelController();

