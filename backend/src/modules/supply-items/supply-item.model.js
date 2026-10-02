import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/sequelize.js';

const SupplyItem = sequelize.define('SupplyItem', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  category: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  unit: {
    type: DataTypes.STRING(20),
    allowNull: false
  },
  itemType: {
    type: DataTypes.ENUM('PRODUCT', 'SERVICE', 'FEE'),
    allowNull: false,
    defaultValue: 'PRODUCT'
  }
}, {
  tableName: 'supply_items',
  timestamps: true,
  paranoid: true
});

export default SupplyItem;

