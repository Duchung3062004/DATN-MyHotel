import User from '../users/user.model.js';
import Role from '../roles/role.model.js';
import { generateToken, generateRefreshToken } from '../../middlewares/auth.middleware.js';
import crypto from 'crypto';
import bcrypt from 'bcrypt';

class AuthService {
  /**
   * Register a new user
   * @param {Object} userData - User registration data
   * @returns {Object} Registration result
   */
  async register(userData) {
    try {
      const { email, password, fullName, phone, role_id = "770e8400-e29b-41d4-a716-446655440003" } = userData;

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
        role_id: role_id || null, // Default to null if not provided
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
          include: [{ model: Role, as: 'role', required: false }]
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

  async googleLogin(userId) {
    try {
      // Find user by id
      const user = await User.findOne(
        {
          where: { id: userId },
          include: [{ model: Role, as: 'role', required: false }]
        }
      );

      if (!user) {
        throw new Error('User not found');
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

  /**
   * Reset password with token
   * @param {string} token - Reset token
   * @param {string} newPassword - New password
   * @returns {Object} Reset result
   */
  async resetPassword(email, newPassword) {
    try {
      // Find valid reset token
      const user = await User.findOne({ where: { email } });

      if (!user) {
        throw new Error('Invalid email');
      }

      // Update user password
      await user.update({
        password: await bcrypt.hash(newPassword, 10)
      });

      return {
        success: true,
        message: 'Password reset successfully'
      };
    } catch (error) {
      throw new Error(`Password reset failed: ${error.message}`);
    }
  }

  /**
   * User by id (no password) — dùng sau khi verify JWT
   * @param {string} userId
   */
  async getUserById(userId) {
    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password'] },
      include: [{ model: Role, as: 'role', required: false }]
    });
    return user;
  }

  /**
   * Đăng nhập bằng Google OAuth — JWT giống luồng email/password
   * @param {import('sequelize').Model} user - User instance từ Passport
   */
  async loginWithGoogle(user) {
    try {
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
            attributes: ['id', 'name']
          }
        ]
      });

      if (user) {
        return user;
      }

      const customerRole = await Role.findOne({ where: { name: 'Customer' } });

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
            attributes: ['id', 'name']
          }
        ]
      });
    } catch (error) {
      throw new Error(`Error processing Google user: ${error.message}`);
    }
  }
}

export default new AuthService();
