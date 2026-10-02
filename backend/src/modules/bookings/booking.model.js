import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/sequelize.js';

const Booking = sequelize.define('Booking', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false
  },
  checkinDate: {
    type: DataTypes.DATE,
    allowNull: false
  },
  checkoutDate: {
    type: DataTypes.DATE,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED'),
    allowNull: false,
    defaultValue: 'PENDING'
  },
  pricePerNight: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  roomSubtotal: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  extraAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    defaultValue: 0
  },
  discountAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    defaultValue: 0
  },
  totalPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  paymentStatus: {
    type: DataTypes.ENUM('PAID', 'PARTIALLY_PAID', 'UNPAID'),
    allowNull: false,
    defaultValue: 'UNPAID'
  },
  note: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  createdByStaffId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'hotel_staffs',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL'
  },
  customerId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT'
  },
  roomId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'rooms',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT'
  },
  voucherId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'vouchers',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL'
  }
}, {
  tableName: 'bookings',
  timestamps: true,
  paranoid: true
});

export default Booking;

