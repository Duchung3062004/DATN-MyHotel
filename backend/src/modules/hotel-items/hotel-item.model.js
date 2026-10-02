import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/sequelize.js';

const HotelItem = sequelize.define('HotelItem', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false
  },
  hotelId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'hotels',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE'
  },
  costPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  sellPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  },
  supplyItemId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'supply_items',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT'
  }
}, {
  tableName: 'hotel_items',
  timestamps: true,
  paranoid: true,
  indexes: [
    {
      unique: true,
      fields: ['hotelId', 'supplyItemId'],
      name: 'hotel_items_hotel_supply_unique'
    }
  ]
});

export default HotelItem;
