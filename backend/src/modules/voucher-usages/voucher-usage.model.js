import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/sequelize.js';

const VoucherUsage = sequelize.define('VoucherUsage', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false
  },
  voucherId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'vouchers',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT'
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT'
  },
  bookingId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'bookings',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT'
  },
  usedAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'voucher_usages',
  timestamps: true,
  paranoid: true,
  indexes: [
    {
      fields: ['voucherId', 'userId'],
      name: 'voucher_usages_voucher_user'
    },
    {
      fields: ['voucherId']
    },
    {
      fields: ['userId']
    },
    {
      fields: ['bookingId']
    }
  ]
});

export default VoucherUsage;
