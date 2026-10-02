import RoomImage from './room-image.model.js';
import { Op } from 'sequelize';
import { sequelize } from '../../config/sequelize.js';

class RoomImageService {
  async getAllRoomImages(filters = {}) {
    const { page = 1, limit = 10, roomId, isMain, includeDeleted = false } = filters;
    const offset = (page - 1) * limit;

    const whereClause = {};

    if (roomId) whereClause.roomId = roomId;
    if (isMain !== undefined) whereClause.isMain = isMain === 'true' || isMain === true;

    const { count, rows } = await RoomImage.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['displayOrder', 'ASC'], ['createdAt', 'DESC']],
      paranoid: !includeDeleted
    });

    return {
      items: rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    };
  }

  async getRoomImageById(id, includeDeleted = false) {
    return await RoomImage.findByPk(id, {
      paranoid: !includeDeleted
    });
  }

  async getImagesByRoomId(roomId) {
    return await RoomImage.findAll({
      where: { roomId },
      order: [['displayOrder', 'ASC'], ['createdAt', 'DESC']]
    });
  }

  async getMainImageByRoomId(roomId) {
    return await RoomImage.findOne({
      where: { roomId, isMain: true }
    });
  }

  async createRoomImage(data) {
    const transaction = await sequelize.transaction();
    try {
      // If this is set as main image, unset other main images for the same room
      if (data.isMain) {
        await RoomImage.update(
          { isMain: false },
          { where: { roomId: data.roomId, isMain: true }, transaction }
        );
      }

      const roomImage = await RoomImage.create(data, { transaction });
      await transaction.commit();
      return roomImage;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async updateRoomImage(id, data) {
    const transaction = await sequelize.transaction();
    try {
      const roomImage = await RoomImage.findByPk(id, { transaction });
      if (!roomImage) {
        throw new Error('Room image not found');
      }

      // If setting as main image, unset other main images for the same room
      if (data.isMain && !roomImage.isMain) {
        await RoomImage.update(
          { isMain: false },
          { where: { roomId: roomImage.roomId, isMain: true, id: { [Op.ne]: id } }, transaction }
        );
      }

      await roomImage.update(data, { transaction });
      await transaction.commit();
      return roomImage;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async setMainImage(id) {
    const transaction = await sequelize.transaction();
    try {
      const roomImage = await RoomImage.findByPk(id, { transaction });
      if (!roomImage) {
        throw new Error('Room image not found');
      }

      // Unset all main images for the same room
      await RoomImage.update(
        { isMain: false },
        { where: { roomId: roomImage.roomId, isMain: true }, transaction }
      );

      // Set this image as main
      await roomImage.update({ isMain: true }, { transaction });
      await transaction.commit();
      return roomImage;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async updateDisplayOrder(id, displayOrder) {
    const roomImage = await RoomImage.findByPk(id);
    if (!roomImage) {
      throw new Error('Room image not found');
    }

    await roomImage.update({ displayOrder });
    return roomImage;
  }

  async deleteRoomImage(id) {
    const roomImage = await RoomImage.findByPk(id);
    if (!roomImage) {
      throw new Error('Room image not found');
    }

    await roomImage.destroy();
    return true;
  }

  async restoreRoomImage(id) {
    const roomImage = await RoomImage.findByPk(id, { paranoid: false });
    if (!roomImage) {
      throw new Error('Room image not found');
    }

    await roomImage.restore();
    return roomImage;
  }

  async getStatistics() {
    const [totalImages, mainImages] = await Promise.all([
      RoomImage.count(),
      RoomImage.count({ where: { isMain: true } })
    ]);

    return {
      totalImages,
      mainImages,
      additionalImages: totalImages - mainImages
    };
  }
}

export default new RoomImageService();
