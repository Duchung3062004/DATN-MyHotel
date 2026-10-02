import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/sequelize.js';

const HotelStaff = sequelize.define('HotelStaff', {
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
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE'
  },
  position: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  hireDate: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  }
}, {
  tableName: 'hotel_staffs',
  timestamps: true,
  paranoid: true,
  indexes: [
    {
      unique: true,
      fields: ['hotelId', 'userId']
    }
  ]
});

export default HotelStaff;

