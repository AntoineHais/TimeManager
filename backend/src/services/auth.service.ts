import { UserModel } from '../models';
import { User, UserRole, CreateUserInput } from '../types';
import { hashPassword, comparePassword } from '../utils/password.util';
import { generateAccessToken, generateRefreshToken, JWTPayload } from '../utils/jwt.util';
import logger from '../utils/logger.util';

export class AuthService {
  private userModel: UserModel;

  constructor() {
    this.userModel = new UserModel();
  }

  /**
   * Authentifie un utilisateur
   */
  async login(email: string, password: string): Promise<{ user: User; accessToken: string; refreshToken: string } | null> {
    try {
      // 1. Trouver l'utilisateur par email
      const user = this.userModel.findByEmail(email);
      
      if (!user) {
        logger.warn(`Login attempt failed: user not found - ${email}`);
        return null;
      }

      // 2. Vérifier que l'utilisateur est actif
      if (!user.is_active) {
        logger.warn(`Login attempt failed: user inactive - ${email}`);
        return null;
      }

      // 3. Vérifier le mot de passe
      const isPasswordValid = await comparePassword(password, user.password_hash);
      
      if (!isPasswordValid) {
        logger.warn(`Login attempt failed: invalid password - ${email}`);
        return null;
      }

      // 4. Générer les tokens
      const payload: JWTPayload = {
        userId: user.id,
        email: user.email,
        role: user.role
      };

      const accessToken = generateAccessToken(payload);
      const refreshToken = generateRefreshToken(payload);

      logger.info(`User logged in successfully: ${email}`);

      return {
        user,
        accessToken,
        refreshToken
      };
    } catch (error) {
      logger.error('Login error:', error);
      throw error;
    }
  }

  /**
   * Rafraîchit les tokens
   */
  async refreshTokens(userId: number): Promise<{ accessToken: string; refreshToken: string } | null> {
    try {
      const user = this.userModel.findById(userId);
      
      if (!user || !user.is_active) {
        return null;
      }

      const payload: JWTPayload = {
        userId: user.id,
        email: user.email,
        role: user.role
      };

      const accessToken = generateAccessToken(payload);
      const refreshToken = generateRefreshToken(payload);

      logger.info(`Tokens refreshed for user: ${user.email}`);

      return { accessToken, refreshToken };
    } catch (error) {
      logger.error('Refresh token error:', error);
      throw error;
    }
  }

  /**
   * Enregistre un nouvel utilisateur (pour ADMIN uniquement)
   */
  async register(input: CreateUserInput): Promise<User> {
    try {
      // Vérifier si l'email existe déjà
      const existingUser = this.userModel.findByEmail(input.email);
      
      if (existingUser) {
        throw new Error('Email already exists');
      }

      // Hasher le mot de passe
      const password_hash = await hashPassword(input.password);

      // Créer l'utilisateur
      const user = this.userModel.create({
        ...input,
        password_hash
      });

      logger.info(`New user registered: ${user.email}`);

      return user;
    } catch (error) {
      logger.error('Registration error:', error);
      throw error;
    }
  }

  /**
   * Change le mot de passe d'un utilisateur
   */
  async changePassword(userId: number, oldPassword: string, newPassword: string): Promise<boolean> {
    try {
      const user = this.userModel.findById(userId);
      
      if (!user) {
        return false;
      }

      // Vérifier l'ancien mot de passe
      const isOldPasswordValid = await comparePassword(oldPassword, user.password_hash);
      
      if (!isOldPasswordValid) {
        logger.warn(`Password change failed: invalid old password - User ID: ${userId}`);
        return false;
      }

      // Hasher le nouveau mot de passe
      const newPasswordHash = await hashPassword(newPassword);

      // Mettre à jour
      const updated = this.userModel.updatePassword(userId, newPasswordHash);

      if (updated) {
        logger.info(`Password changed successfully for user ID: ${userId}`);
      }

      return updated;
    } catch (error) {
      logger.error('Change password error:', error);
      throw error;
    }
  }

  /**
   * Récupère les informations d'un utilisateur
   */
  getUserById(userId: number): User | null {
    return this.userModel.findById(userId);
  }
}

export default AuthService;
