import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/sequelize.js';

const Room = sequelize.define('Room', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false
  },
  number: {
    type: DataTypes.STRING(10),
    allowNull: false
  },
  floor: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  bedSingle: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  bedDouble: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  hasBalcony: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  capacity: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('AVAILABLE', 'LOCK'),
    allowNull: false,
    defaultValue: 'AVAILABLE'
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
  typeId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'room_types',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT'
  }
}, {
  tableName: 'rooms',
  timestamps: true,
  paranoid: true,
  indexes: [
    {
      unique: false,
      fields: ['hotelId', 'number'],
      name: 'rooms_hotel_number_idx'
    }
  ]
});

export default Room;

