import express from 'express';
import userController from './user.controller.js';
import userValidation from './user.validation.js';
import { authenticate, adminOnly, authorize } from '../../middlewares/auth.middleware.js';

const router = express.Router();

// All user routes require authentication
router.use(authenticate);
const selfOrAdmin = (req, res, next) => {
  if (req.user.role?.name?.toLowerCase() === 'admin') return next();
  if (req.params.id !== req.user.id || (req.body?.role_id && req.body.role_id !== req.user.role_id)) {
    return res.status(403).json({ success: false, message: 'Insufficient permissions' });
  }
  if (req.method === 'PUT') {
    req.body = Object.fromEntries(Object.entries(req.body).filter(([key]) => ['fullName', 'email', 'phone'].includes(key)));
  }
  next();
};

// Create user
router.post('/', adminOnly, userValidation.createUser, userController.createUser);

// Get all users (admin only)
router.get('/', authorize('admin', 'staff'), userValidation.getAllUsers, userController.getAllUsers);

// Get user statistics
router.get('/statistic', adminOnly, userController.getStatistics);

// Get user by ID (admin or moderator)
router.get('/:id', selfOrAdmin, userValidation.getUserById, userController.getUserById);

// Update user (admin only)
router.put('/:id', selfOrAdmin, userValidation.updateUser, userController.updateUser);

// Delete user (admin only)
router.delete('/:id', adminOnly, userValidation.deleteUser, userController.deleteUser);

export default router;
