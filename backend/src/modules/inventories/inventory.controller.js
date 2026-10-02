import inventoryService from './inventory.service.js';

class InventoryController {
  async getAllInventories(req, res) {
    try {
      const filters = req.query;
      const result = await inventoryService.getAllInventories(filters);

      res.status(200).json({
        success: true,
        message: 'Inventories retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get all inventories error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve inventories',
        code: 'GET_INVENTORIES_FAILED'
      });
    }
  }

  async getInventoryById(req, res) {
    try {
      const { id } = req.params;
      const inventory = await inventoryService.getInventoryById(id);

      if (!inventory) {
        return res.status(404).json({
          success: false,
          message: 'Inventory not found',
          code: 'INVENTORY_NOT_FOUND'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Inventory retrieved successfully',
        data: { inventory }
      });
    } catch (error) {
      console.error('Get inventory by ID error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve inventory',
        code: 'GET_INVENTORY_FAILED'
      });
    }
  }

  async createInventory(req, res) {
    try {
      const inventory = await inventoryService.createInventory(req.body);

      res.status(201).json({
        success: true,
        message: 'Inventory created successfully',
        data: { inventory }
      });
    } catch (error) {
      console.error('Create inventory error:', error);

      res.status(400).json({
        success: false,
        message: error.message || 'Failed to create inventory',
        code: 'CREATE_INVENTORY_FAILED'
      });
    }
  }

  async updateInventory(req, res) {
    try {
      const { id } = req.params;
      const inventory = await inventoryService.updateInventory(id, req.body);

      res.status(200).json({
        success: true,
        message: 'Inventory updated successfully',
        data: { inventory }
      });
    } catch (error) {
      console.error('Update inventory error:', error);

      if (error.message === 'Inventory not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'INVENTORY_NOT_FOUND'
        });
      }

      res.status(400).json({
        success: false,
        message: error.message || 'Failed to update inventory',
        code: 'UPDATE_INVENTORY_FAILED'
      });
    }
  }

  async deleteInventory(req, res) {
    try {
      const { id } = req.params;
      await inventoryService.deleteInventory(id);

      res.status(200).json({
        success: true,
        message: 'Inventory deleted successfully'
      });
    } catch (error) {
      console.error('Delete inventory error:', error);

      if (error.message === 'Inventory not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'INVENTORY_NOT_FOUND'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to delete inventory',
        code: 'DELETE_INVENTORY_FAILED'
      });
    }
  }

  async restoreInventory(req, res) {
    try {
      const { id } = req.params;
      const inventory = await inventoryService.restoreInventory(id);

      res.status(200).json({
        success: true,
        message: 'Inventory restored successfully',
        data: { inventory }
      });
    } catch (error) {
      console.error('Restore inventory error:', error);

      if (error.message === 'Inventory not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'INVENTORY_NOT_FOUND'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to restore inventory',
        code: 'RESTORE_INVENTORY_FAILED'
      });
    }
  }

  async getStatistics(req, res) {
    try {
      const result = await inventoryService.getStatistics();
      res.status(200).json({
        success: true,
        message: 'Inventory statistics retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get inventory statistics error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve inventory statistics',
        code: 'GET_STATISTICS_FAILED'
      });
    }
  }
}

export default new InventoryController();

