import { Router } from 'express';
import { SessionController } from '../controllers/session.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { requireEmployee, requireManager } from '../middlewares/role.middleware';

const router = Router();
const sessionController = new SessionController();

// Toutes les routes nécessitent d'être connecté
router.use(authMiddleware);

/**
 * GET /api/sessions/my
 * Mes sessions
 */
router.get('/my', requireEmployee, sessionController.getMySessions);

/**
 * GET /api/sessions/stats/my?startDate=...&endDate=...
 * Mes statistiques de sessions
 */
router.get('/stats/my', requireEmployee, sessionController.getMyStats);

/**
 * GET /api/sessions/anomalies
 * Mes anomalies de sessions
 */
router.get('/anomalies', requireEmployee, sessionController.getAnomalies);

/**
 * GET /api/sessions/team/:teamId?startDate=...&endDate=...
 * Sessions d'une équipe (MANAGER+)
 */
router.get('/team/:teamId', requireManager, sessionController.getTeamSessions);

/**
 * GET /api/sessions/user/:userId
 * Sessions d'un utilisateur (MANAGER+)
 */
router.get('/user/:userId', requireManager, sessionController.getUserSessions);

/**
 * GET /api/sessions/stats/user/:userId?startDate=...&endDate=...
 * Statistiques d'un utilisateur (MANAGER+)
 */
router.get('/stats/user/:userId', requireManager, sessionController.getUserStats);

/**
 * GET /api/sessions/current/:userId
 * Session en cours d'un utilisateur (MANAGER+)
 */
router.get('/current/:userId', requireManager, sessionController.getCurrentSession);

export default router;
