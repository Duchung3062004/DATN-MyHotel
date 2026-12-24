import hotelItemService from './hotel-item.service.js';

class HotelItemController {
  async getAllHotelItems(req, res) {
    try {
      const filters = req.catalogFilters;
      const result = await hotelItemService.getAllHotelItems(filters);

      res.status(200).json({
        success: true,
        message: 'Hotel items retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get all hotel items error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve hotel items',
        code: 'GET_HOTEL_ITEMS_FAILED'
      });
    }
  }

  async getHotelItemById(req, res) {
    try {
      const { id } = req.params;
      const hotelItem = await hotelItemService.getHotelItemById(id);

      if (!hotelItem) {
        return res.status(404).json({
          success: false,
          message: 'Hotel item not found',
          code: 'HOTEL_ITEM_NOT_FOUND'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Hotel item retrieved successfully',
        data: { hotelItem }
      });
    } catch (error) {
      console.error('Get hotel item by ID error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve hotel item',
        code: 'GET_HOTEL_ITEM_FAILED'
      });
    }
  }

  async createHotelItem(req, res) {
    try {
      const hotelItem = await hotelItemService.createHotelItem(req.body);

      res.status(201).json({
        success: true,
        message: 'Hotel item created successfully',
        data: { hotelItem }
      });
    } catch (error) {
      console.error('Create hotel item error:', error);

      res.status(400).json({
        success: false,
        message: error.message || 'Failed to create hotel item',
        code: 'CREATE_HOTEL_ITEM_FAILED'
      });
    }
  }

  async updateHotelItem(req, res) {
    try {
      const { id } = req.params;
      const hotelItem = await hotelItemService.updateHotelItem(id, req.body);

      res.status(200).json({
        success: true,
        message: 'Hotel item updated successfully',
        data: { hotelItem }
      });
    } catch (error) {
      console.error('Update hotel item error:', error);

      if (error.message === 'Hotel item not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'HOTEL_ITEM_NOT_FOUND'
        });
      }

      res.status(400).json({
        success: false,
        message: error.message || 'Failed to update hotel item',
        code: 'UPDATE_HOTEL_ITEM_FAILED'
      });
    }
  }

  async deleteHotelItem(req, res) {
    try {
      const { id } = req.params;
      await hotelItemService.deleteHotelItem(id);

      res.status(200).json({
        success: true,
        message: 'Hotel item deleted successfully'
      });
    } catch (error) {
      console.error('Delete hotel item error:', error);

      if (error.message === 'Hotel item not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'HOTEL_ITEM_NOT_FOUND'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to delete hotel item',
        code: 'DELETE_HOTEL_ITEM_FAILED'
      });
    }
  }

  async restoreHotelItem(req, res) {
    try {
      const { id } = req.params;
      const hotelItem = await hotelItemService.restoreHotelItem(id);

      res.status(200).json({
        success: true,
        message: 'Hotel item restored successfully',
        data: { hotelItem }
      });
    } catch (error) {
      console.error('Restore hotel item error:', error);

      if (error.message === 'Hotel item not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'HOTEL_ITEM_NOT_FOUND'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to restore hotel item',
        code: 'RESTORE_HOTEL_ITEM_FAILED'
      });
    }
  }

  async getStatistics(req, res) {
    try {
      const result = await hotelItemService.getStatistics();
      res.status(200).json({
        success: true,
        message: 'Hotel item statistics retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get hotel item statistics error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve hotel item statistics',
        code: 'GET_STATISTICS_FAILED'
      });
    }
  }
}

export default new HotelItemController();

