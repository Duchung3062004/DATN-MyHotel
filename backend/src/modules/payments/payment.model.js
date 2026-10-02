import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/sequelize.js';

const Payment = sequelize.define('Payment', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  method: {
    type: DataTypes.ENUM('CASH', 'BANK_TRANSFER', 'VNPAY'),
    allowNull: false
  },
  gatewayTransactionId: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  transactionRef: {
    type: DataTypes.STRING(100),
    allowNull: true,
    unique: true
  },
  paidAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('PENDING', 'SUCCESS', 'FAILED', 'REFUNDED'),
    allowNull: false,
    defaultValue: 'PENDING'
  },
  type: {
    type: DataTypes.ENUM('CHARGE', 'REFUND'),
    allowNull: false,
    defaultValue: 'CHARGE'
  },
  bookingId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'bookings',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE'
  }
}, {
  tableName: 'payments',
  timestamps: true,
  paranoid: true
});

export default Payment;

