import authService from './auth.service.js';
import { verifyToken } from '../../middlewares/auth.middleware.js';

const clientAppUrl = () => process.env.CLIENT_URL || process.env.FRONTEND_URL || 'http://localhost:5173';

class AuthController {
  /**
   * Register a new user
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async register(req, res) {
    try {
      const result = await authService.register(req.body);

      res.status(201).json(result);
    } catch (error) {
      console.error('Register error:', error);

      res.status(400).json({
        success: false,
        message: error.message,
        code: 'REGISTRATION_FAILED'
      });
    }
  }

  /**
   * Login user
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async login(req, res) {
    try {
      const { email, password } = req.body;
      const loginInfo = {
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      };

      const result = await authService.login(email, password, loginInfo);

      res.status(200).json(result);
    } catch (error) {
      console.error('Login error:', error);

      res.status(401).json({
        success: false,
        message: error.message,
        code: 'LOGIN_FAILED'
      });
    }
  }

  async googleLogin(req, res) {
    try {
      const { userId } = req.body;

      const result = await authService.googleLogin(userId);

      res.status(200).json(result);
    } catch (error) {
      console.error('Google login error:', error);

      res.status(401).json({
        success: false,
        message: error.message,
        code: 'GOOGLE_LOGIN_FAILED'
      });
    }
  }

  /**
   * Change password for authenticated user
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async changePassword(req, res) {
    try {
      const { currentPassword, newPassword } = req.body;
      const userId = req.user.id;

      const result = await authService.changePassword(userId, currentPassword, newPassword);

      res.status(200).json(result);
    } catch (error) {
      console.error('Change password error:', error);

      res.status(400).json({
        success: false,
        message: error.message,
        code: 'CHANGE_PASSWORD_FAILED'
      });
    }
  }

  /**
   * Reset password
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async resetPassword(req, res) {
    try {
      const { email, password } = req.body;

      const result = await authService.resetPassword(email, password);

      res.status(200).json(result);
    } catch (error) {
      console.error('Reset password error:', error);

      res.status(400).json({
        success: false,
        message: error.message,
        code: 'RESET_PASSWORD_FAILED'
      });
    }
  }

  /**
 * @api {get} /api/auth/google/callback Callback từ Google OAuth
 * @apiName GoogleCallback
 * @apiGroup Auth
 * @apiDescription Xử lý callback từ Google OAuth và tạo JWT token
 */
  async googleCallback(req, res) {
    try {
      console.log('🔍 Google callback received');

      if (!req.user) {
        console.error('❌ No user found in request');
        return res.redirect(`${clientAppUrl()}/auth/error?message=Google authentication failed`);
      }

      console.log('✅ User found in request:', req.user.email);

      // Tạo JWT token cho user
      const result = await authService.loginWithGoogle(req.user);

      console.log('✅ JWT tokens created successfully', result);

      const base = clientAppUrl();
      const redirectUrl = `${base}/auth/success?token=${encodeURIComponent(result.accessToken)}&refreshToken=${encodeURIComponent(result.refreshToken)}&userId=${encodeURIComponent(result.user.id)}`;
      console.log('✅ Redirecting to:', redirectUrl);

      return res.redirect(redirectUrl);
    } catch (error) {
      console.error('❌ Error in Google callback:', error);
      console.error('❌ Error stack:', error.stack);
      const msg = encodeURIComponent(`Login failed - ${error.message}`);
      return res.redirect(`${clientAppUrl()}/auth/error?message=${msg}`);
    }
  }

  async googleSuccess(req, res) {
    try {
      const { token, refreshToken } = req.body;

      if (!token || !refreshToken) {
        return res.status(400).json({
          success: false,
          message: 'Token không hợp lệ',
          code: 'INVALID_GOOGLE_TOKENS'
        });
      }

      const decoded = verifyToken(token);
      const user = await authService.getUserById(decoded.id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
          code: 'USER_NOT_FOUND'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Đăng nhập Google thành công',
        data: {
          user,
          accessToken: token,
          refreshToken
        }
      });
    } catch (error) {
      console.error('Error in Google success:', error);
      const status = error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError' ? 401 : 500;
      return res.status(status).json({
        success: false,
        message: error.message || 'Lỗi máy chủ nội bộ',
        code: error.name === 'TokenExpiredError' ? 'TOKEN_EXPIRED' : 'GOOGLE_SUCCESS_FAILED'
      });
    }
  }
}

export default new AuthController();
