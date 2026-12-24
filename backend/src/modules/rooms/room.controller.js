import roomService from './room.service.js';

class RoomController {
  async getRoomsWithBookings(req, res) {
    try {
      const result = await roomService.getRoomsWithBookings(req.query, req.hotelAccess.hotelIds);
      res.status(200).json({
        success: true,
        message: 'Rooms with active and upcoming bookings retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get rooms with bookings error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve rooms with bookings',
        code: 'GET_ROOMS_WITH_BOOKINGS_FAILED'
      });
    }
  }

  async getAllRooms(req, res) {
    try {
      const result = await roomService.getAllRooms(req.query);
      res.status(200).json({
        success: true,
        message: 'Rooms retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get all rooms error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve rooms',
        code: 'GET_ROOMS_FAILED'
      });
    }
  }

  async getRoomById(req, res) {
    try {
      const { id } = req.params;
      const room = await roomService.getRoomById(id);
      if (!room) {
        return res.status(404).json({
          success: false,
          message: 'Room not found',
          code: 'ROOM_NOT_FOUND'
        });
      }
      res.status(200).json({
        success: true,
        message: 'Room retrieved successfully',
        data: { room }
      });
    } catch (error) {
      console.error('Get room by ID error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve room',
        code: 'GET_ROOM_FAILED'
      });
    }
  }

  async createRoom(req, res) {
    try {
      const room = await roomService.createRoom(req.body);
      res.status(201).json({
        success: true,
        message: 'Room created successfully',
        data: { room }
      });
    } catch (error) {
      console.error('Create room error:', error);
      if (error.code === 'ROOM_TAKEN') {
        return res.status(409).json({
          success: false,
          message: error.message,
          code: 'ROOM_TAKEN'
        });
      }
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to create room',
        code: 'CREATE_ROOM_FAILED'
      });
    }
  }

  async updateRoom(req, res) {
    try {
      const { id } = req.params;
      const room = await roomService.updateRoom(id, req.body);
      res.status(200).json({
        success: true,
        message: 'Room updated successfully',
        data: { room }
      });
    } catch (error) {
      console.error('Update room error:', error);
      if (error.message === 'Room not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'ROOM_NOT_FOUND'
        });
      }
      if (error.code === 'ROOM_TAKEN') {
        return res.status(409).json({
          success: false,
          message: error.message,
          code: 'ROOM_TAKEN'
        });
      }
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to update room',
        code: 'UPDATE_ROOM_FAILED'
      });
    }
  }

  async deleteRoom(req, res) {
    try {
      const { id } = req.params;
      await roomService.deleteRoom(id);
      res.status(200).json({
        success: true,
        message: 'Room deleted successfully'
      });
    } catch (error) {
      console.error('Delete room error:', error);
      if (error.message === 'Room not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'ROOM_NOT_FOUND'
        });
      }
      res.status(500).json({
        success: false,
        message: 'Failed to delete room',
        code: 'DELETE_ROOM_FAILED'
      });
    }
  }

  async restoreRoom(req, res) {
    try {
      const { id } = req.params;
      const room = await roomService.restoreRoom(id);
      res.status(200).json({
        success: true,
        message: 'Room restored successfully',
        data: { room }
      });
    } catch (error) {
      console.error('Restore room error:', error);
      if (error.message === 'Room not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'ROOM_NOT_FOUND'
        });
      }
      res.status(500).json({
        success: false,
        message: 'Failed to restore room',
        code: 'RESTORE_ROOM_FAILED'
      });
    }
  }

  async getStatistics(req, res) {
    try {
      const result = await roomService.getStatistics(req.hotelAccess.hotelIds);
      res.status(200).json({
        success: true,
        message: 'Room statistics retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get room statistics error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve room statistics',
        code: 'GET_STATISTICS_FAILED'
      });
    }
  }
}

export default new RoomController();

