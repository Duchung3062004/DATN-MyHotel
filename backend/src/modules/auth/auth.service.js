import User from '../users/user.model.js';
import Role from '../roles/role.model.js';
import { generateToken, generateRefreshToken } from '../../middlewares/auth.middleware.js';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import bcrypt from 'bcrypt';
import { sequelize } from '../../config/sequelize.js';
import { clientAppUrl } from '../../config/client-urls.js';

const resetCooldown = new Map();
function resetKey(user) {
  if (!process.env.JWT_SECRET) throw new Error('Missing JWT secret');
  return process.env.JWT_SECRET + ':reset:' + user.id + ':' + (user.password || '');
}

class AuthService {
  /**
   * Register a new user
   * @param {Object} userData - User registration data
   * @returns {Object} Registration result
   */
  async register(userData) {
    try {
      const { email, password, fullName, phone } = userData;
      const role = await Role.findOne({ where: { name: 'Customer', isActive: true } });
      if (!role) throw new Error('Customer role not found');

      // Check if user already exists
      const existingUser = await User.findOne({
        where: { email }
      });

      if (existingUser) {
        throw new Error('Email already exists');
      }

      // Create new user
      const user = await User.create({
        email,
        fullName,
        phone,
        role_id: role.id,
        password: await bcrypt.hash(password, 10)
      });

      // Generate JWT tokens
      const tokenPayload = {
        id: user.id,
        email: user.email,
        role_id: user.role_id
      };

      const accessToken = generateToken(tokenPayload);
      const refreshToken = generateRefreshToken(tokenPayload);

      // Remove password from response
      const userResponse = user.toJSON();
      delete userResponse.password;
      userResponse.role = { id: role.id, name: role.name };

      return {
        success: true,
        message: 'User registered successfully',
        data: {
          user: userResponse,
          accessToken,
          refreshToken
        }
      };
    } catch (error) {
      throw new Error(`Registration failed: ${error.message}`);
    }
  }

  /**
   * Login user
   * @param {string} email - User email
   * @param {string} password - User password
   * @param {Object} loginInfo - Additional login information
   * @returns {Object} Login result
   */
  async login(email, password, loginInfo = {}) {
    try {
      // Find user by email
      const user = await User.findOne(
        {
          where: { email },
          include: [{ model: Role, as: 'role', required: true, where: { isActive: true } }]
        }
      );

      if (!user) {
        throw new Error('Invalid email or password');
      }

      // Verify password
      if (!user.password) {
        throw new Error('Invalid email or password');
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid) {
        throw new Error('Invalid email or password');
      }

      // Generate JWT tokens
      const tokenPayload = {
        id: user.id,
        email: user.email,
        role_id: user.role_id
      };

      const accessToken = generateToken(tokenPayload);
      const refreshToken = generateRefreshToken(tokenPayload);

      // Remove password from response
      const userResponse = user.toJSON();
      delete userResponse.password;

      return {
        success: true,
        message: 'Login successful',
        data: {
          user: userResponse,
          accessToken,
          refreshToken
        }
      };
    } catch (error) {
      throw new Error(`Login failed: ${error.message}`);
    }
  }


  /**
   * Change password for authenticated user
   * @param {string} userId - User ID from JWT
   * @param {string} currentPassword - Current password
   * @param {string} newPassword - New password
   * @returns {Object} Change password result
   */
  async changePassword(userId, currentPassword, newPassword) {
    try {
      // Find user by ID
      const user = await User.findByPk(userId);

      if (!user) {
        throw new Error('User not found');
      }

      // Verify current password
      const isPasswordValid = await bcrypt.compare(currentPassword, user.password);

      if (!isPasswordValid) {
        throw new Error('Current password is incorrect');
      }

      // Update password
      await user.update({
        password: await bcrypt.hash(newPassword, 10)
      });

      return {
        success: true,
        message: 'Password changed successfully'
      };
    } catch (error) {
      throw new Error(`Change password failed: ${error.message}`);
    }
  }

  async requestReset(email, origin) {
    if (typeof email !== 'string' || !email.trim() || email.length > 100) return;
    const user = await User.findOne({ where: { email: email.trim() } });
    if (!user || resetCooldown.has(user.id)) return;
    const { EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS } = process.env;
    if (!EMAIL_HOST || !EMAIL_PORT || !EMAIL_USER || !EMAIL_PASS) throw new Error('Missing mail configuration');
    const token = jwt.sign({ sub: user.id }, resetKey(user), { expiresIn: '15m' });
    const link = new URL('/auth/forgot-password', clientAppUrl(origin));
    link.hash = new URLSearchParams({ userId: user.id, token }).toString();
    const mail = nodemailer.createTransport({
      host: EMAIL_HOST, port: Number(EMAIL_PORT), secure: Number(EMAIL_PORT) === 465,
      auth: { user: EMAIL_USER, pass: EMAIL_PASS }, connectionTimeout: 8000
    });
    resetCooldown.set(user.id, true);
    try {
      await mail.sendMail({
        from: EMAIL_USER, to: user.email, subject: 'MyHotel – Đặt lại mật khẩu',
        text: 'Liên kết này có hiệu lực trong 15 phút. Nếu bạn không yêu cầu đổi mật khẩu, hãy bỏ qua email này.\n' + link.href
      });
      setTimeout(() => resetCooldown.delete(user.id), 60000).unref();
    } catch (error) {
      resetCooldown.delete(user.id);
      throw error;
    }
  }

  async resetPassword(userId, token, newPassword) {
    return sequelize.transaction(async transaction => {
      const user = await User.findByPk(userId, { transaction, lock: transaction.LOCK.UPDATE });
      if (!user) throw new Error('Invalid reset link');
      const claims = jwt.verify(token, resetKey(user), { algorithms: ['HS256'] });
      if (claims.sub !== user.id) throw new Error('Invalid reset link');
      await user.update({ password: await bcrypt.hash(newPassword, 10) }, { transaction });
      return { success: true };
    });
  }

  /**
   * User by id (no password) — dùng sau khi verify JWT
   * @param {string} userId
   */
  async getUserById(userId) {
    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password'] },
      include: [{ model: Role, as: 'role', required: true, where: { isActive: true } }]
    });
    return user;
  }

  /**
   * Đăng nhập bằng Google OAuth — JWT giống luồng email/password
   * @param {import('sequelize').Model} user - User instance từ Passport
   */
  async loginWithGoogle(user) {
    try {
      if (!user.role?.isActive) throw new Error('Inactive role');
      const tokenPayload = {
        id: user.id,
        email: user.email,
        role_id: user.role_id
      };

      const accessToken = generateToken(tokenPayload);
      const refreshToken = generateRefreshToken(tokenPayload);

      const userResponse = user.toJSON();
      delete userResponse.password;

      return {
        accessToken,
        refreshToken,
        user: userResponse
      };
    } catch (error) {
      throw new Error(`Google login failed: ${error.message}`);
    }
  }

  /**
   * Tìm hoặc tạo user từ Google profile
   * @param {{ email: string, fullName: string }} googleProfile
   */
  async findOrCreateGoogleUser(googleProfile) {
    try {
      const email = googleProfile.email;

      let user = await User.findOne({
        where: { email },
        include: [
          {
            model: Role,
            as: 'role',
            attributes: ['id', 'name', 'isActive']
          }
        ]
      });

      if (user) {
        return user;
      }

      const customerRole = await Role.findOne({ where: { name: 'Customer', isActive: true } });

      if (!customerRole) {
        throw new Error('Customer role not found in database');
      }

      const randomPassword = crypto.randomBytes(32).toString('hex');
      const hashedPassword = await bcrypt.hash(randomPassword, 10);

      const newUser = await User.create({
        fullName: googleProfile.fullName,
        email,
        password: hashedPassword,
        role_id: customerRole.id
      });

      return User.findByPk(newUser.id, {
        include: [
          {
            model: Role,
            as: 'role',
            attributes: ['id', 'name', 'isActive']
          }
        ]
      });
    } catch (error) {
      throw new Error(`Error processing Google user: ${error.message}`);
    }
  }
}

export default new AuthService();
