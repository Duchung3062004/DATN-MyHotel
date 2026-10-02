'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('vouchers', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      hotelId: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'hotels',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      code: {
        type: Sequelize.STRING(30),
        allowNull: false,
        unique: true
      },
      name: {
        type: Sequelize.STRING(120),
        allowNull: true
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      discountType: {
        type: Sequelize.ENUM('PERCENT', 'FIXED'),
        allowNull: false
      },
      discountValue: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      maxDiscount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      minOrderAmount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      startAt: {
        type: Sequelize.DATE,
        allowNull: true
      },
      endAt: {
        type: Sequelize.DATE,
        allowNull: true
      },
      usageLimit: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      perUserLimit: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      appliesTo: {
        type: Sequelize.ENUM('ROOM', 'EXTRA', 'TOTAL'),
        allowNull: false,
        defaultValue: 'TOTAL'
      },
      isActive: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true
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

    await queryInterface.addIndex('vouchers', ['code'], {
      unique: true,
      name: 'vouchers_code_unique'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('vouchers');
  }
};

