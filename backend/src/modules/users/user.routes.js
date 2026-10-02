import express from 'express';
import userController from './user.controller.js';
import userValidation from './user.validation.js';
import { authenticate, adminOnly, adminOrModerator } from '../../middlewares/auth.middleware.js';

const router = express.Router();

// All user routes require authentication
router.use(authenticate);

// Create user
router.post('/', userValidation.createUser, userController.createUser);

// Get all users (admin only)
router.get('/', userValidation.getAllUsers, userController.getAllUsers);

// Get user statistics
router.get('/statistic', userController.getStatistics);

// Get user by ID (admin or moderator)
router.get('/:id', userValidation.getUserById, userController.getUserById);

// Update user (admin only)
router.put('/:id', userValidation.updateUser, userController.updateUser);

// Delete user (admin only)
router.delete('/:id', userValidation.deleteUser, userController.deleteUser);

export default router;
