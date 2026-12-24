import userService from './user.service.js';
import { authenticate, adminOnly, adminOrModerator } from '../../middlewares/auth.middleware.js';

class UserController {
  /**
   * Create user
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async createUser(req, res) {
    try {
      const user = await userService.createUser(req.body);

      res.status(201).json({
        success: true,
        message: 'User created successfully',
        data: { user }
      });
    } catch (error) {
      console.error('Create user error:', error);

      if (error.message === 'Email already exists') {
        return res.status(400).json({
          success: false,
          message: error.message,
          code: 'EMAIL_ALREADY_EXISTS'
        });
      }

      res.status(400).json({
        success: false,
        message: 'Failed to create user',
        code: 'CREATE_USER_FAILED'
      });
    }
  }

  /**
   * Get all users (admin only)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getAllUsers(req, res) {
    try {
      const customersOnly = req.user.role.name.toLowerCase() === 'staff';
      const result = await userService.getAllUsers(req.query, customersOnly);

      res.status(200).json({
        success: true,
        message: 'Users retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get all users error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve users',
        code: 'GET_USERS_FAILED'
      });
    }
  }

  /**
   * Get user by ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getUserById(req, res) {
    try {
      const { id } = req.params;
      const user = await userService.getUserById(id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
          code: 'USER_NOT_FOUND'
        });
      }

      res.status(200).json({
        success: true,
        message: 'User retrieved successfully',
        data: { user }
      });
    } catch (error) {
      console.error('Get user by ID error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve user',
        code: 'GET_USER_FAILED'
      });
    }
  }

  /**
   * Update user (admin only)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateUser(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const updatedUser = await userService.updateUser(id, updateData);

      res.status(200).json({
        success: true,
        message: 'User updated successfully',
        data: { user: updatedUser }
      });
    } catch (error) {
      console.error('Update user error:', error);

      if (error.message === 'User not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'USER_NOT_FOUND'
        });
      }

      res.status(400).json({
        success: false,
        message: error.message,
        code: 'UPDATE_USER_FAILED'
      });
    }
  }

  /**
   * Delete user (admin only)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async deleteUser(req, res) {
    try {
      const { id } = req.params;
      const currentUserId = req.user.id;

      await userService.deleteUser(id, currentUserId);

      res.status(200).json({
        success: true,
        message: 'User deleted successfully'
      });
    } catch (error) {
      console.error('Delete user error:', error);

      if (error.message === 'User not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'USER_NOT_FOUND'
        });
      }

      if (error.message === 'Cannot delete your own account') {
        return res.status(400).json({
          success: false,
          message: error.message,
          code: 'SELF_DELETE_NOT_ALLOWED'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to delete user',
        code: 'DELETE_USER_FAILED'
      });
    }
  }

  async getStatistics(req, res) {
    try {
      const result = await userService.getStatistics();
      res.status(200).json({
        success: true,
        message: 'User statistics retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get user statistics error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve user statistics',
        code: 'GET_STATISTICS_FAILED'
      });
    }
  }

}

export default new UserController();
