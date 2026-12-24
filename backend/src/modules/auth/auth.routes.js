import express from 'express';
import authController from './auth.controller.js';
import authValidation from './auth.validation.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import passport from 'passport';
import { clientAppUrl } from '../../config/client-urls.js';

const router = express.Router();

// Public routes (no authentication required)
router.post('/register', authValidation.register, authController.register);
router.post('/login', authValidation.login, authController.login);
router.post('/refresh-token', authController.refresh);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authValidation.resetPassword, authController.resetPassword);

// Protected routes (authentication required)
router.put('/change-password', authenticate, authValidation.changePassword, authController.changePassword);

/**
 * Đăng nhập bằng Google OAuth
 * @route GET /api/auth/google
 */
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

/**
 * Callback từ Google OAuth
 * @route GET /api/auth/google/callback
 */
router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: `${clientAppUrl()}/auth/login` }),
  authController.googleCallback
);

/**
 * Xử lý thành công đăng nhập Google
 * @route POST /api/auth/google/success
 */
router.post('/google/success', authController.googleSuccess);

export default router;
