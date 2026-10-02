import roomImageService from './room-image.service.js';

class RoomImageController {
  async getAllRoomImages(req, res) {
    try {
      const filters = req.query;
      const result = await roomImageService.getAllRoomImages(filters);

      res.status(200).json({
        success: true,
        message: 'Room images retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get all room images error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve room images',
        code: 'GET_ROOM_IMAGES_FAILED'
      });
    }
  }

  async getRoomImageById(req, res) {
    try {
      const { id } = req.params;
      const roomImage = await roomImageService.getRoomImageById(id);

      if (!roomImage) {
        return res.status(404).json({
          success: false,
          message: 'Room image not found',
          code: 'ROOM_IMAGE_NOT_FOUND'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Room image retrieved successfully',
        data: { roomImage }
      });
    } catch (error) {
      console.error('Get room image by ID error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve room image',
        code: 'GET_ROOM_IMAGE_FAILED'
      });
    }
  }

  async getImagesByRoomId(req, res) {
    try {
      const { roomId } = req.params;
      const images = await roomImageService.getImagesByRoomId(roomId);

      res.status(200).json({
        success: true,
        message: 'Room images retrieved successfully',
        data: { images }
      });
    } catch (error) {
      console.error('Get images by room ID error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve room images',
        code: 'GET_ROOM_IMAGES_FAILED'
      });
    }
  }

  async getMainImageByRoomId(req, res) {
    try {
      const { roomId } = req.params;
      const mainImage = await roomImageService.getMainImageByRoomId(roomId);

      res.status(200).json({
        success: true,
        message: 'Main image retrieved successfully',
        data: { mainImage }
      });
    } catch (error) {
      console.error('Get main image error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve main image',
        code: 'GET_MAIN_IMAGE_FAILED'
      });
    }
  }

  async createRoomImage(req, res) {
    try {
      const roomImage = await roomImageService.createRoomImage(req.body);

      res.status(201).json({
        success: true,
        message: 'Room image created successfully',
        data: { roomImage }
      });
    } catch (error) {
      console.error('Create room image error:', error);

      res.status(400).json({
        success: false,
        message: error.message || 'Failed to create room image',
        code: 'CREATE_ROOM_IMAGE_FAILED'
      });
    }
  }

  async updateRoomImage(req, res) {
    try {
      const { id } = req.params;
      const roomImage = await roomImageService.updateRoomImage(id, req.body);

      res.status(200).json({
        success: true,
        message: 'Room image updated successfully',
        data: { roomImage }
      });
    } catch (error) {
      console.error('Update room image error:', error);

      if (error.message === 'Room image not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'ROOM_IMAGE_NOT_FOUND'
        });
      }

      res.status(400).json({
        success: false,
        message: error.message || 'Failed to update room image',
        code: 'UPDATE_ROOM_IMAGE_FAILED'
      });
    }
  }

  async setMainImage(req, res) {
    try {
      const { id } = req.params;
      const roomImage = await roomImageService.setMainImage(id);

      res.status(200).json({
        success: true,
        message: 'Main image set successfully',
        data: { roomImage }
      });
    } catch (error) {
      console.error('Set main image error:', error);

      if (error.message === 'Room image not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'ROOM_IMAGE_NOT_FOUND'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to set main image',
        code: 'SET_MAIN_IMAGE_FAILED'
      });
    }
  }

  async updateDisplayOrder(req, res) {
    try {
      const { id } = req.params;
      const { displayOrder } = req.body;
      const roomImage = await roomImageService.updateDisplayOrder(id, displayOrder);

      res.status(200).json({
        success: true,
        message: 'Display order updated successfully',
        data: { roomImage }
      });
    } catch (error) {
      console.error('Update display order error:', error);

      if (error.message === 'Room image not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'ROOM_IMAGE_NOT_FOUND'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to update display order',
        code: 'UPDATE_DISPLAY_ORDER_FAILED'
      });
    }
  }

  async deleteRoomImage(req, res) {
    try {
      const { id } = req.params;
      await roomImageService.deleteRoomImage(id);

      res.status(200).json({
        success: true,
        message: 'Room image deleted successfully'
      });
    } catch (error) {
      console.error('Delete room image error:', error);

      if (error.message === 'Room image not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'ROOM_IMAGE_NOT_FOUND'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to delete room image',
        code: 'DELETE_ROOM_IMAGE_FAILED'
      });
    }
  }

  async restoreRoomImage(req, res) {
    try {
      const { id } = req.params;
      const roomImage = await roomImageService.restoreRoomImage(id);

      res.status(200).json({
        success: true,
        message: 'Room image restored successfully',
        data: { roomImage }
      });
    } catch (error) {
      console.error('Restore room image error:', error);

      if (error.message === 'Room image not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'ROOM_IMAGE_NOT_FOUND'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to restore room image',
        code: 'RESTORE_ROOM_IMAGE_FAILED'
      });
    }
  }

  async getStatistics(req, res) {
    try {
      const result = await roomImageService.getStatistics();
      res.status(200).json({
        success: true,
        message: 'Room image statistics retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get room image statistics error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve room image statistics',
        code: 'GET_STATISTICS_FAILED'
      });
    }
  }
}

export default new RoomImageController();
