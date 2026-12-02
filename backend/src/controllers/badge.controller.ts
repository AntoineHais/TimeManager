import { Request, Response, NextFunction } from 'express';
import { BadgeService } from '../services/badge.service';
import logger from '../utils/logger.util';

export class BadgeController {
  private badgeService: BadgeService;

  constructor() {
    this.badgeService = new BadgeService();
  }

  /**
   * POST /api/badge/in
   * Badge d'entrée
   */
  badgeIn = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

      const userId = req.user.userId;

      const result = await this.badgeService.badgeIn(userId);

      res.status(201).json({
        success: true,
        data: {
          badge: result.badge,
          session: result.session
        },
        message: 'Badge IN successful'
      });
    } catch (error: any) {
      if (error.message.includes('already open')) {
        res.status(400).json({
          success: false,
          error: {
            code: 'BADGE_SESSION_ALREADY_OPEN',
            message: error.message
          }
        });
        return;
      }
      next(error);
    }
  };

  /**
   * POST /api/badge/out
   * Badge de sortie
   */
  badgeOut = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

      const userId = req.user.userId;

      const result = await this.badgeService.badgeOut(userId);

      res.status(200).json({
        success: true,
        data: {
          badge: result.badge,
          session: result.session
        },
        message: 'Badge OUT successful'
      });
    } catch (error: any) {
      if (error.message.includes('No open session')) {
        res.status(400).json({
          success: false,
          error: {
            code: 'BADGE_NO_OPEN_SESSION',
            message: error.message
          }
        });
        return;
      }
      next(error);
    }
  };

  /**
   * GET /api/badge/current
   * Récupère la session en cours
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

      const userId = req.user.userId;
      const session = this.badgeService.getCurrentSession(userId);

      res.status(200).json({
        success: true,
        data: {
          hasOpenSession: session !== null,
          session: session
        }
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/badge/history
   * Récupère l'historique des badges
   */
  getHistory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

      const userId = req.user.userId;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;

      const badges = this.badgeService.getBadgeHistory(userId, limit);

      res.status(200).json({
        success: true,
        data: {
          badges,
          total: badges.length
        }
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/badge/stats
   * Récupère les statistiques de badge
   */
  getStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

      const userId = req.user.userId;
      const stats = this.badgeService.getBadgeStats(userId);

      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  };
}

export default BadgeController;
