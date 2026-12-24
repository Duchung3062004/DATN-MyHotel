import authService from './auth.service.js';
import { verifyToken, generateToken } from '../../middlewares/auth.middleware.js';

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

  async refresh(req, res) {
    try {
      const { id } = verifyToken(req.body?.refreshToken, 'refresh');
      const user = await authService.getUserById(id);
      if (!user) return res.status(401).json({ success: false });
      const accessToken = generateToken({ id: user.id, email: user.email, role_id: user.role_id });
      return res.json({ success: true, data: { accessToken } });
    } catch {
      return res.status(401).json({ success: false, message: 'Phiên đăng nhập đã hết hạn' });
    }
  }

  async forgotPassword(req, res) {
    try {
      await authService.requestReset(req.body?.email);
      return res.json({ success: true });
    } catch {
      return res.status(503).json({ success: false, message: 'Chưa thể gửi email khôi phục. Vui lòng thử lại sau.' });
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
      const { userId, token, password } = req.body;
      const result = await authService.resetPassword(userId, token, password);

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
      if (!req.user) {
        console.error('❌ No user found in request');
        return res.redirect(`${clientAppUrl()}/auth/login`);
      }

      // Tạo JWT token cho user
      const result = await authService.loginWithGoogle(req.user);

      const params = new URLSearchParams({ token: result.accessToken, refreshToken: result.refreshToken });
      return res.redirect(clientAppUrl() + '/auth/success#' + params);
    } catch (error) {
      console.error('❌ Error in Google callback:', error);
      console.error('❌ Error stack:', error.stack);
      return res.redirect(`${clientAppUrl()}/auth/login`);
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
      if (verifyToken(refreshToken, 'refresh').id !== decoded.id) return res.status(401).json({ success: false });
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
