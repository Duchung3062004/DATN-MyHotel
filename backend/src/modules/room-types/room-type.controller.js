import roomTypeService from './room-type.service.js';

class RoomTypeController {
  async getAllRoomTypes(req, res) {
    try {
      const result = await roomTypeService.getAllRoomTypes(req.catalogFilters);
      res.status(200).json({
        success: true,
        message: 'Room types retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get all room types error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve room types',
        code: 'GET_ROOM_TYPES_FAILED'
      });
    }
  }

  async getRoomTypeById(req, res) {
    try {
      const { id } = req.params;
      const roomType = await roomTypeService.getRoomTypeById(id);
      if (!roomType) {
        return res.status(404).json({
          success: false,
          message: 'Room type not found',
          code: 'ROOM_TYPE_NOT_FOUND'
        });
      }
      res.status(200).json({
        success: true,
        message: 'Room type retrieved successfully',
        data: { roomType }
      });
    } catch (error) {
      console.error('Get room type by ID error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve room type',
        code: 'GET_ROOM_TYPE_FAILED'
      });
    }
  }

  async createRoomType(req, res) {
    try {
      const roomType = await roomTypeService.createRoomType(req.body);
      res.status(201).json({
        success: true,
        message: 'Room type created successfully',
        data: { roomType }
      });
    } catch (error) {
      console.error('Create room type error:', error);
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to create room type',
        code: 'CREATE_ROOM_TYPE_FAILED'
      });
    }
  }

  async updateRoomType(req, res) {
    try {
      const { id } = req.params;
      const roomType = await roomTypeService.updateRoomType(id, req.body);
      res.status(200).json({
        success: true,
        message: 'Room type updated successfully',
        data: { roomType }
      });
    } catch (error) {
      console.error('Update room type error:', error);
      if (error.message === 'Room type not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'ROOM_TYPE_NOT_FOUND'
        });
      }
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to update room type',
        code: 'UPDATE_ROOM_TYPE_FAILED'
      });
    }
  }

  async deleteRoomType(req, res) {
    try {
      const { id } = req.params;
      await roomTypeService.deleteRoomType(id);
      res.status(200).json({
        success: true,
        message: 'Room type deleted successfully'
      });
    } catch (error) {
      console.error('Delete room type error:', error);
      if (error.message === 'Room type not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'ROOM_TYPE_NOT_FOUND'
        });
      }
      res.status(500).json({
        success: false,
        message: 'Failed to delete room type',
        code: 'DELETE_ROOM_TYPE_FAILED'
      });
    }
  }

  async restoreRoomType(req, res) {
    try {
      const { id } = req.params;
      const roomType = await roomTypeService.restoreRoomType(id);
      res.status(200).json({
        success: true,
        message: 'Room type restored successfully',
        data: { roomType }
      });
    } catch (error) {
      console.error('Restore room type error:', error);
      if (error.message === 'Room type not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'ROOM_TYPE_NOT_FOUND'
        });
      }
      res.status(500).json({
        success: false,
        message: 'Failed to restore room type',
        code: 'RESTORE_ROOM_TYPE_FAILED'
      });
    }
  }

  async getStatistics(req, res) {
    try {
      const result = await roomTypeService.getStatistics();
      res.status(200).json({
        success: true,
        message: 'Room type statistics retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get room type statistics error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve room type statistics',
        code: 'GET_STATISTICS_FAILED'
      });
    }
  }
}

export default new RoomTypeController();

