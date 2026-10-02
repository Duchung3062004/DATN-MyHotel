import supplyItemService from './supply-item.service.js';

class SupplyItemController {
  async getAllSupplyItems(req, res) {
    try {
      const filters = req.query;
      const result = await supplyItemService.getAllSupplyItems(filters);

      res.status(200).json({
        success: true,
        message: 'Supply items retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get all supply items error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve supply items',
        code: 'GET_SUPPLY_ITEMS_FAILED'
      });
    }
  }

  async getSelectList(req, res) {
    try {
      const result = await supplyItemService.getSelectList();

      res.status(200).json({
        success: true,
        message: 'Supply item select list retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get supply item select list error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve supply item select list',
        code: 'GET_SUPPLY_ITEM_SELECT_LIST_FAILED'
      });
    }
  }

  async getSupplyItemById(req, res) {
    try {
      const { id } = req.params;
      const supplyItem = await supplyItemService.getSupplyItemById(id);

      if (!supplyItem) {
        return res.status(404).json({
          success: false,
          message: 'Supply item not found',
          code: 'SUPPLY_ITEM_NOT_FOUND'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Supply item retrieved successfully',
        data: { supplyItem }
      });
    } catch (error) {
      console.error('Get supply item by ID error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve supply item',
        code: 'GET_SUPPLY_ITEM_FAILED'
      });
    }
  }

  async createSupplyItem(req, res) {
    try {
      const supplyItem = await supplyItemService.createSupplyItem(req.body);

      res.status(201).json({
        success: true,
        message: 'Supply item created successfully',
        data: { supplyItem }
      });
    } catch (error) {
      console.error('Create supply item error:', error);

      res.status(400).json({
        success: false,
        message: error.message || 'Failed to create supply item',
        code: 'CREATE_SUPPLY_ITEM_FAILED'
      });
    }
  }

  async updateSupplyItem(req, res) {
    try {
      const { id } = req.params;
      const supplyItem = await supplyItemService.updateSupplyItem(id, req.body);

      res.status(200).json({
        success: true,
        message: 'Supply item updated successfully',
        data: { supplyItem }
      });
    } catch (error) {
      console.error('Update supply item error:', error);

      if (error.message === 'Supply item not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'SUPPLY_ITEM_NOT_FOUND'
        });
      }

      res.status(400).json({
        success: false,
        message: error.message || 'Failed to update supply item',
        code: 'UPDATE_SUPPLY_ITEM_FAILED'
      });
    }
  }

  async deleteSupplyItem(req, res) {
    try {
      const { id } = req.params;
      await supplyItemService.deleteSupplyItem(id);

      res.status(200).json({
        success: true,
        message: 'Supply item deleted successfully'
      });
    } catch (error) {
      console.error('Delete supply item error:', error);

      if (error.message === 'Supply item not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'SUPPLY_ITEM_NOT_FOUND'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to delete supply item',
        code: 'DELETE_SUPPLY_ITEM_FAILED'
      });
    }
  }

  async restoreSupplyItem(req, res) {
    try {
      const { id } = req.params;
      const supplyItem = await supplyItemService.restoreSupplyItem(id);

      res.status(200).json({
        success: true,
        message: 'Supply item restored successfully',
        data: { supplyItem }
      });
    } catch (error) {
      console.error('Restore supply item error:', error);

      if (error.message === 'Supply item not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'SUPPLY_ITEM_NOT_FOUND'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to restore supply item',
        code: 'RESTORE_SUPPLY_ITEM_FAILED'
      });
    }
  }

  async getStatistics(req, res) {
    try {
      const result = await supplyItemService.getStatistics();
      res.status(200).json({
        success: true,
        message: 'Supply item statistics retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get supply item statistics error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve supply item statistics',
        code: 'GET_STATISTICS_FAILED'
      });
    }
  }
}

export default new SupplyItemController();

