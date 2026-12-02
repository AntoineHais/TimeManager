import { Router } from 'express';
import { StatsController } from '../controllers/stats.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { requireEmployee, requireManager, requireAdmin } from '../middlewares/role.middleware';

const router = Router();
const statsController = new StatsController();

// Toutes les routes nécessitent d'être connecté
router.use(authMiddleware);

/**
 * GET /api/stats/my?startDate=...&endDate=...
 * Mes KPIs personnels
 */
router.get('/my', requireEmployee, statsController.getMyKPIs);

/**
 * GET /api/stats/my/daily?startDate=...&endDate=...
 * Mon graphique heures par jour
 */
router.get('/my/daily', requireEmployee, statsController.getMyDailyChart);

/**
 * GET /api/stats/my/weekly?startDate=...&endDate=...
 * Mon graphique heures par semaine
 */
router.get('/my/weekly', requireEmployee, statsController.getMyWeeklyChart);

/**
 * GET /api/stats/global?startDate=...&endDate=...
 * KPIs globaux (ADMIN)
 */
router.get('/global', requireAdmin, statsController.getGlobalKPIs);

/**
 * GET /api/stats/team/:teamId?startDate=...&endDate=...
 * KPIs d'une équipe (MANAGER+)
 */
router.get('/team/:teamId', requireManager, statsController.getTeamKPIs);

/**
 * GET /api/stats/user/:userId?startDate=...&endDate=...
 * KPIs d'un utilisateur (MANAGER+)
 */
router.get('/user/:userId', requireManager, statsController.getUserKPIs);

export default router;
