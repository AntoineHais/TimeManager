import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/user.service';
import { UserRole } from '../types';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  /**
   * GET /api/users
   * Liste tous les utilisateurs (ADMIN)
   */
  getAllUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const users = this.userService.getAllUsers();

      res.status(200).json({
        success: true,
        data: {
          users,
          total: users.length
        }
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/users/:id
   * Récupère un utilisateur par ID
   */
  getUserById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

      const userId = parseInt(req.params.id as string);

      if (isNaN(userId)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_INVALID_ID',
            message: 'Invalid user ID'
          }
        });
        return;
      }

      const user = this.userService.getUserById(
        userId,
        req.user.userId,
        req.user.role
      );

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

      res.status(200).json({
        success: true,
        data: { user }
      });
    } catch (error: any) {
      if (error.message === 'Insufficient permissions') {
        res.status(403).json({
          success: false,
          error: {
            code: 'PERMISSION_DENIED',
            message: error.message
          }
        });
        return;
      }
      next(error);
    }
  };

  /**
   * GET /api/users/team/:teamId
   * Récupère les utilisateurs d'une équipe (MANAGER+)
   */
  getUsersByTeam = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

      const teamId = parseInt(req.params.teamId as string);

      if (isNaN(teamId)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_INVALID_ID',
            message: 'Invalid team ID'
          }
        });
        return;
      }

      const users = this.userService.getUsersByTeam(
        teamId,
        req.user.userId,
        req.user.role
      );

      res.status(200).json({
        success: true,
        data: {
          users,
          total: users.length
        }
      });
    } catch (error: any) {
      if (error.message === 'Team not found') {
        res.status(404).json({
          success: false,
          error: {
            code: 'TEAM_NOT_FOUND',
            message: error.message
          }
        });
        return;
      }
      if (error.message === 'Insufficient permissions') {
        res.status(403).json({
          success: false,
          error: {
            code: 'PERMISSION_DENIED',
            message: error.message
          }
        });
        return;
      }
      next(error);
    }
  };

  /**
   * POST /api/users
   * Crée un nouvel utilisateur (ADMIN)
   */
  createUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { email, password, first_name, last_name, role, team_id } = req.body;

      // Validation basique
      if (!email || !password || !first_name || !last_name || !role) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_MISSING_FIELDS',
            message: 'All fields are required'
          }
        });
        return;
      }

      const user = await this.userService.createUser({
        email,
        password,
        first_name,
        last_name,
        role,
        team_id: team_id || null
      });

      res.status(201).json({
        success: true,
        data: { user },
        message: 'User created successfully'
      });
    } catch (error: any) {
      if (error.message === 'Email already exists') {
        res.status(400).json({
          success: false,
          error: {
            code: 'USER_EMAIL_EXISTS',
            message: error.message
          }
        });
        return;
      }
      if (error.message === 'Team not found') {
        res.status(404).json({
          success: false,
          error: {
            code: 'TEAM_NOT_FOUND',
            message: error.message
          }
        });
        return;
      }
      next(error);
    }
  };

  /**
   * PUT /api/users/:id
   * Met à jour un utilisateur (ADMIN)
   */
  updateUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = parseInt(req.params.id as string);

      if (isNaN(userId)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_INVALID_ID',
            message: 'Invalid user ID'
          }
        });
        return;
      }

      const user = this.userService.updateUser(userId, req.body);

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

      res.status(200).json({
        success: true,
        data: { user },
        message: 'User updated successfully'
      });
    } catch (error: any) {
      if (error.message === 'Email already exists') {
        res.status(400).json({
          success: false,
          error: {
            code: 'USER_EMAIL_EXISTS',
            message: error.message
          }
        });
        return;
      }
      next(error);
    }
  };

  /**
   * DELETE /api/users/:id
   * Supprime un utilisateur (ADMIN)
   */
  deleteUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = parseInt(req.params.id as string);

      if (isNaN(userId)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_INVALID_ID',
            message: 'Invalid user ID'
          }
        });
        return;
      }

      const deleted = this.userService.deleteUser(userId);

      if (!deleted) {
        res.status(404).json({
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found'
          }
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'User deleted successfully'
      });
    } catch (error: any) {
      if (error.message === 'Cannot delete the last admin user') {
        res.status(400).json({
          success: false,
          error: {
            code: 'USER_LAST_ADMIN',
            message: error.message
          }
        });
        return;
      }
      next(error);
    }
  };

  /**
   * PATCH /api/users/:id/toggle-status
   * Active/Désactive un utilisateur (ADMIN)
   */
  toggleUserStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = parseInt(req.params.id as string);

      if (isNaN(userId)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_INVALID_ID',
            message: 'Invalid user ID'
          }
        });
        return;
      }

      const user = this.userService.toggleUserStatus(userId);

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

      res.status(200).json({
        success: true,
        data: { user },
        message: `User ${user.is_active ? 'activated' : 'deactivated'} successfully`
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/users/stats
   * Statistiques des utilisateurs (ADMIN)
   */
  getUserStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const stats = this.userService.getUserStats();

      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  };
}

export default UserController;
