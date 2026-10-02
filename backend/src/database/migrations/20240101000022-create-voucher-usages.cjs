'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('voucher_usages', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      voucherId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'vouchers',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },
      userId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },
      bookingId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'bookings',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },
      usedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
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

    await queryInterface.addIndex('voucher_usages', ['voucherId', 'userId'], {
      name: 'voucher_usages_voucher_user_idx'
    });

    await queryInterface.addIndex('voucher_usages', ['voucherId'], {
      name: 'voucher_usages_voucher_idx'
    });

    await queryInterface.addIndex('voucher_usages', ['userId'], {
      name: 'voucher_usages_user_idx'
    });

    await queryInterface.addIndex('voucher_usages', ['bookingId'], {
      name: 'voucher_usages_booking_idx'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('voucher_usages');
  }
};
