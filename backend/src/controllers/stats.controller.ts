import { Request, Response, NextFunction } from 'express';
import { StatsService } from '../services/stats.service';

export class StatsController {
  private statsService: StatsService;

  constructor() {
    this.statsService = new StatsService();
  }

  /**
   * GET /api/stats/my?startDate=...&endDate=...
   * Mes KPIs personnels
   */
  getMyKPIs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

      const kpis = this.statsService.getPersonalKPIs(
        req.user.userId,
        startDate,
        endDate,
        req.user.userId,
        req.user.role
      );

      res.status(200).json({
        success: true,
        data: kpis
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/stats/my/daily?startDate=...&endDate=...
   * Mon graphique heures par jour
   */
  getMyDailyChart = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

      const chartData = this.statsService.getDailyHoursChart(
        req.user.userId,
        startDate,
        endDate,
        req.user.userId,
        req.user.role
      );

      res.status(200).json({
        success: true,
        data: chartData
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/stats/my/weekly?startDate=...&endDate=...
   * Mon graphique heures par semaine
   */
  getMyWeeklyChart = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

      const chartData = this.statsService.getWeeklyHoursChart(
        req.user.userId,
        startDate,
        endDate,
        req.user.userId,
        req.user.role
      );

      res.status(200).json({
        success: true,
        data: chartData
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/stats/user/:userId?startDate=...&endDate=...
   * KPIs d'un utilisateur (MANAGER/ADMIN)
   */
  getUserKPIs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

      const kpis = this.statsService.getPersonalKPIs(
        userId,
        startDate,
        endDate,
        req.user.userId,
        req.user.role
      );

      res.status(200).json({
        success: true,
        data: kpis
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
   * GET /api/stats/team/:teamId?startDate=...&endDate=...
   * KPIs d'une équipe (MANAGER/ADMIN)
   */
  getTeamKPIs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

      const kpis = this.statsService.getTeamKPIs(
        teamId,
        startDate,
        endDate,
        req.user.userId,
        req.user.role
      );

      res.status(200).json({
        success: true,
        data: kpis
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
   * GET /api/stats/global?startDate=...&endDate=...
   * KPIs globaux (ADMIN)
   */
  getGlobalKPIs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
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

      const kpis = this.statsService.getGlobalKPIs(startDate, endDate);

      res.status(200).json({
        success: true,
        data: kpis
      });
    } catch (error) {
      next(error);
    }
  };
}

export default StatsController;
