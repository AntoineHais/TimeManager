import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { UserModel } from '../models';
import { verifyRefreshToken } from '../utils/jwt.util';
import logger from '../utils/logger.util';

export class AuthController {
  private authService: AuthService;
  private userModel: UserModel;

  constructor() {
    this.authService = new AuthService();
    this.userModel = new UserModel();
  }

  /**
   * POST /api/auth/login
   * Connexion d'un utilisateur
   */
  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { email, password } = req.body;

      const result = await this.authService.login(email, password);

      if (!result) {
        res.status(401).json({
          success: false,
          error: {
            code: 'AUTH_INVALID_CREDENTIALS',
            message: 'Invalid email or password'
          }
        });
        return;
      }

      const { user, accessToken, refreshToken } = result;

      // Définir les cookies HttpOnly
      res.cookie('accessToken', accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 15 * 60 * 1000 // 15 minutes
      });

      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 jours
      });

      // Retourner les infos utilisateur (sans password_hash)
      const userDTO = this.userModel.toDTO(user);

      res.status(200).json({
        success: true,
        data: {
          user: userDTO
        },
        message: 'Login successful'
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * POST /api/auth/logout
   * Déconnexion d'un utilisateur
   */
  logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Supprimer les cookies
      res.clearCookie('accessToken');
      res.clearCookie('refreshToken');

      if (req.user) {
        logger.info(`User logged out: ${req.user.email}`);
      }

      res.status(200).json({
        success: true,
        message: 'Logout successful'
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * POST /api/auth/refresh
   * Rafraîchit les tokens
   */
  refresh = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const refreshToken = req.cookies?.refreshToken;

      if (!refreshToken) {
        res.status(401).json({
          success: false,
          error: {
            code: 'AUTH_NO_REFRESH_TOKEN',
            message: 'No refresh token provided'
          }
        });
        return;
      }

      // Vérifier le refresh token
      const decoded = verifyRefreshToken(refreshToken);

      if (!decoded) {
        res.status(401).json({
          success: false,
          error: {
            code: 'AUTH_INVALID_REFRESH_TOKEN',
            message: 'Invalid or expired refresh token'
          }
        });
        return;
      }

      // Générer de nouveaux tokens
      const tokens = await this.authService.refreshTokens(decoded.userId);

      if (!tokens) {
        res.status(401).json({
          success: false,
          error: {
            code: 'AUTH_REFRESH_FAILED',
            message: 'Failed to refresh tokens'
          }
        });
        return;
      }

      // Définir les nouveaux cookies
      res.cookie('accessToken', tokens.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 15 * 60 * 1000
      });

      res.cookie('refreshToken', tokens.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000
      });

      res.status(200).json({
        success: true,
        message: 'Tokens refreshed successfully'
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/auth/me
   * Récupère les informations de l'utilisateur connecté
   */
  getCurrentUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: {
            code: 'AUTH_REQUIRED',
            message: 'Authentication required'
          }
        });
        return;
      }

      const user = this.userModel.findById(req.user.userId);

      if (!user) {
        res.status(404).json({
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found'
          }
        });
        return;
      }

      const userDTO = this.userModel.toDTO(user);

      res.status(200).json({
        success: true,
        data: {
          user: userDTO
        }
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * POST /api/auth/change-password
   * Change le mot de passe de l'utilisateur connecté
   */
  changePassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: {
            code: 'AUTH_REQUIRED',
            message: 'Authentication required'
          }
        });
        return;
      }

      const { oldPassword, newPassword } = req.body;

      const success = await this.authService.changePassword(
        req.user.userId,
        oldPassword,
        newPassword
      );

      if (!success) {
        res.status(400).json({
          success: false,
          error: {
            code: 'AUTH_INVALID_OLD_PASSWORD',
            message: 'Invalid old password'
          }
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Password changed successfully'
      });
    } catch (error) {
      next(error);
    }
  };
}

export default AuthController;
