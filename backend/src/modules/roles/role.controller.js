import roleService from './role.service.js';

class RoleController {
  async getAllRoles(req, res) {
    try {
      const filters = req.query;
      const result = await roleService.getAllRoles(filters);

      res.status(200).json({
        success: true,
        message: 'Roles retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get all roles error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve roles',
        code: 'GET_ROLES_FAILED'
      });
    }
  }

  async getRoleById(req, res) {
    try {
      const { id } = req.params;
      const role = await roleService.getRoleById(id);

      if (!role) {
        return res.status(404).json({
          success: false,
          message: 'Role not found',
          code: 'ROLE_NOT_FOUND'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Role retrieved successfully',
        data: { role }
      });
    } catch (error) {
      console.error('Get role by ID error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve role',
        code: 'GET_ROLE_FAILED'
      });
    }
  }

  async createRole(req, res) {
    try {
      const role = await roleService.createRole(req.body);

      res.status(201).json({
        success: true,
        message: 'Role created successfully',
        data: { role }
      });
    } catch (error) {
      console.error('Create role error:', error);

      res.status(400).json({
        success: false,
        message: error.message || 'Failed to create role',
        code: 'CREATE_ROLE_FAILED'
      });
    }
  }

  async updateRole(req, res) {
    try {
      const { id } = req.params;
      const role = await roleService.updateRole(id, req.body);

      res.status(200).json({
        success: true,
        message: 'Role updated successfully',
        data: { role }
      });
    } catch (error) {
      console.error('Update role error:', error);

      if (error.message === 'Role not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'ROLE_NOT_FOUND'
        });
      }

      res.status(400).json({
        success: false,
        message: error.message || 'Failed to update role',
        code: 'UPDATE_ROLE_FAILED'
      });
    }
  }

  async deleteRole(req, res) {
    try {
      const { id } = req.params;
      await roleService.deleteRole(id);

      res.status(200).json({
        success: true,
        message: 'Role deleted successfully'
      });
    } catch (error) {
      console.error('Delete role error:', error);

      if (error.message === 'Role not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'ROLE_NOT_FOUND'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to delete role',
        code: 'DELETE_ROLE_FAILED'
      });
    }
  }

  async restoreRole(req, res) {
    try {
      const { id } = req.params;
      const role = await roleService.restoreRole(id);

      res.status(200).json({
        success: true,
        message: 'Role restored successfully',
        data: { role }
      });
    } catch (error) {
      console.error('Restore role error:', error);

      if (error.message === 'Role not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'ROLE_NOT_FOUND'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to restore role',
        code: 'RESTORE_ROLE_FAILED'
      });
    }
  }

  async getStatistics(req, res) {
    try {
      const result = await roleService.getStatistics();
      res.status(200).json({
        success: true,
        message: 'Role statistics retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get role statistics error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve role statistics',
        code: 'GET_STATISTICS_FAILED'
      });
    }
  }
}

export default new RoleController();

