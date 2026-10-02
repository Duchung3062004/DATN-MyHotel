import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/sequelize.js';

const RoomImage = sequelize.define('RoomImage', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false
  },
  roomId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'rooms',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE'
  },
  imageURL: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  displayOrder: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  isMain: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  }
}, {
  tableName: 'room_images',
  timestamps: true,
  paranoid: true,
  indexes: [
    {
      fields: ['roomId']
    },
    {
      fields: ['displayOrder']
    },
    {
      fields: ['isMain']
    }
  ]
});

export default RoomImage;
