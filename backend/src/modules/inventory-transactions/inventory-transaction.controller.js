import inventoryTransactionService from './inventory-transaction.service.js';

class InventoryTransactionController {
  async getAllInventoryTransactions(req, res) {
    try {
      const filters = req.query;
      const result = await inventoryTransactionService.getAllInventoryTransactions(filters);

      res.status(200).json({
        success: true,
        message: 'Inventory transactions retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get all inventory transactions error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve inventory transactions',
        code: 'GET_INVENTORY_TRANSACTIONS_FAILED'
      });
    }
  }

  async getInventoryTransactionById(req, res) {
    try {
      const { id } = req.params;
      const transaction = await inventoryTransactionService.getInventoryTransactionById(id);

      if (!transaction) {
        return res.status(404).json({
          success: false,
          message: 'Inventory transaction not found',
          code: 'INVENTORY_TRANSACTION_NOT_FOUND'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Inventory transaction retrieved successfully',
        data: { transaction }
      });
    } catch (error) {
      console.error('Get inventory transaction by ID error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve inventory transaction',
        code: 'GET_INVENTORY_TRANSACTION_FAILED'
      });
    }
  }

  async createInventoryTransaction(req, res) {
    try {
      const transaction = await inventoryTransactionService.createInventoryTransaction(req.body);

      res.status(201).json({
        success: true,
        message: 'Inventory transaction created successfully',
        data: { transaction }
      });
    } catch (error) {
      console.error('Create inventory transaction error:', error);

      res.status(400).json({
        success: false,
        message: error.message || 'Failed to create inventory transaction',
        code: 'CREATE_INVENTORY_TRANSACTION_FAILED'
      });
    }
  }

  async updateInventoryTransaction(req, res) {
    try {
      const { id } = req.params;
      const transaction = await inventoryTransactionService.updateInventoryTransaction(id, req.body);

      res.status(200).json({
        success: true,
        message: 'Inventory transaction updated successfully',
        data: { transaction }
      });
    } catch (error) {
      console.error('Update inventory transaction error:', error);

      if (error.message === 'Inventory transaction not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'INVENTORY_TRANSACTION_NOT_FOUND'
        });
      }

      res.status(400).json({
        success: false,
        message: error.message || 'Failed to update inventory transaction',
        code: 'UPDATE_INVENTORY_TRANSACTION_FAILED'
      });
    }
  }

  async deleteInventoryTransaction(req, res) {
    try {
      const { id } = req.params;
      await inventoryTransactionService.deleteInventoryTransaction(id);

      res.status(200).json({
        success: true,
        message: 'Inventory transaction deleted successfully'
      });
    } catch (error) {
      console.error('Delete inventory transaction error:', error);

      if (error.message === 'Inventory transaction not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'INVENTORY_TRANSACTION_NOT_FOUND'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to delete inventory transaction',
        code: 'DELETE_INVENTORY_TRANSACTION_FAILED'
      });
    }
  }

  async restoreInventoryTransaction(req, res) {
    try {
      const { id } = req.params;
      const transaction = await inventoryTransactionService.restoreInventoryTransaction(id);

      res.status(200).json({
        success: true,
        message: 'Inventory transaction restored successfully',
        data: { transaction }
      });
    } catch (error) {
      console.error('Restore inventory transaction error:', error);

      if (error.message === 'Inventory transaction not found') {
        return res.status(404).json({
          success: false,
          message: error.message,
          code: 'INVENTORY_TRANSACTION_NOT_FOUND'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to restore inventory transaction',
        code: 'RESTORE_INVENTORY_TRANSACTION_FAILED'
      });
    }
  }

  async getStatistics(req, res) {
    try {
      const result = await inventoryTransactionService.getStatistics();
      res.status(200).json({
        success: true,
        message: 'Inventory transaction statistics retrieved successfully',
        data: result
      });
    } catch (error) {
      console.error('Get inventory transaction statistics error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve inventory transaction statistics',
        code: 'GET_STATISTICS_FAILED'
      });
    }
  }
}

export default new InventoryTransactionController();

