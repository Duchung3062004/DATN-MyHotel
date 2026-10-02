'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('bookings', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      checkinDate: {
        type: Sequelize.DATE,
        allowNull: false
      },
      checkoutDate: {
        type: Sequelize.DATE,
        allowNull: false
      },
      status: {
        type: Sequelize.ENUM('PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED'),
        allowNull: false,
        defaultValue: 'PENDING'
      },
      pricePerNight: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      roomSubtotal: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      extraAmount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
        defaultValue: 0
      },
      discountAmount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
        defaultValue: 0
      },
      totalPrice: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      paymentStatus: {
        type: Sequelize.ENUM('PAID', 'PARTIALLY_PAID', 'UNPAID'),
        allowNull: false,
        defaultValue: 'UNPAID'
      },
      note: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      createdByStaffId: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'hotel_staffs',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      customerId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },
      roomId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'rooms',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },
      voucherId: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'vouchers',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('bookings');
  }
};

