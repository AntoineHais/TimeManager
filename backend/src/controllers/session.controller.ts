import { Request, Response, NextFunction } from 'express';
import { SessionService } from '../services/session.service';

export class SessionController {
  private sessionService: SessionService;

  constructor() {
    this.sessionService = new SessionService();
  }

  /**
   * GET /api/sessions/my
   * Récupère les sessions de l'utilisateur connecté
   */
  getMySessions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;

      const sessions = this.sessionService.getUserSessions(
        req.user.userId,
        req.user.userId,
        req.user.role,
        limit
      );

      res.status(200).json({
        success: true,
        data: {
          sessions,
          total: sessions.length
        }
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/sessions/user/:userId
   * Récupère les sessions d'un utilisateur (MANAGER/ADMIN)
   */
  getUserSessions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

      const userId = parseInt(req.params.userId as string);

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

      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;

      const sessions = this.sessionService.getUserSessions(
        userId,
        req.user.userId,
        req.user.role,
        limit
      );

      res.status(200).json({
        success: true,
        data: {
          sessions,
          total: sessions.length
        }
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
   * GET /api/sessions/team/:teamId
   * Récupère les sessions d'une équipe (MANAGER/ADMIN)
   */
  getTeamSessions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

      const startDate = req.query.startDate as string;
      const endDate = req.query.endDate as string;

      if (!startDate || !endDate) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_MISSING_DATES',
            message: 'Start date and end date are required'
          }
        });
        return;
      }

      const sessions = this.sessionService.getTeamSessions(
        teamId,
        startDate,
        endDate,
        req.user.userId,
        req.user.role
      );

      res.status(200).json({
        success: true,
        data: {
          sessions,
          total: sessions.length
        }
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
   * GET /api/sessions/stats/my
   * Statistiques des sessions de l'utilisateur connecté
   */
  getMyStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

      const startDate = req.query.startDate as string;
      const endDate = req.query.endDate as string;

      if (!startDate || !endDate) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_MISSING_DATES',
            message: 'Start date and end date are required'
          }
        });
        return;
      }

      const stats = this.sessionService.getUserSessionStats(
        req.user.userId,
        startDate,
        endDate,
        req.user.userId,
        req.user.role
      );

      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/sessions/stats/user/:userId
   * Statistiques d'un utilisateur (MANAGER/ADMIN)
   */
  getUserStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

      const userId = parseInt(req.params.userId as string);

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

      const startDate = req.query.startDate as string;
      const endDate = req.query.endDate as string;

      if (!startDate || !endDate) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_MISSING_DATES',
            message: 'Start date and end date are required'
          }
        });
        return;
      }

      const stats = this.sessionService.getUserSessionStats(
        userId,
        startDate,
        endDate,
        req.user.userId,
        req.user.role
      );

      res.status(200).json({
        success: true,
        data: stats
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
   * GET /api/sessions/current/:userId
   * Session en cours d'un utilisateur (MANAGER/ADMIN)
   */
  getCurrentSession = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

      const userId = parseInt(req.params.userId as string);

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

      const session = this.sessionService.getCurrentSession(
        userId,
        req.user.userId,
        req.user.role
      );

      res.status(200).json({
        success: true,
        data: {
          hasOpenSession: session !== null,
          session
        }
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
   * GET /api/sessions/anomalies
   * Détecte les anomalies dans les sessions
   */
  getAnomalies = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

      const anomalies = this.sessionService.detectAnomalies(req.user.userId);

      res.status(200).json({
        success: true,
        data: anomalies
      });
    } catch (error) {
      next(error);
    }
  };
}

export default SessionController;
