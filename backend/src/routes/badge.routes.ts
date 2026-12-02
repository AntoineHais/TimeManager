import { Router } from 'express';
import { BadgeController } from '../controllers/badge.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { requireEmployee } from '../middlewares/role.middleware';

const router = Router();
const badgeController = new BadgeController();

// Toutes les routes badge nécessitent d'être connecté
router.use(authMiddleware);

/**
 * POST /api/badge/in
 * Badge d'entrée (EMPLOYEE, MANAGER, ADMIN)
 */
router.post('/in', requireEmployee, badgeController.badgeIn);

/**
 * POST /api/badge/out
 * Badge de sortie (EMPLOYEE, MANAGER, ADMIN)
 */
router.post('/out', requireEmployee, badgeController.badgeOut);

/**
 * GET /api/badge/current
 * Session en cours
 */
router.get('/current', requireEmployee, badgeController.getCurrentSession);

/**
 * GET /api/badge/history
 * Historique des badges (?limit=50)
 */
router.get('/history', requireEmployee, badgeController.getHistory);

/**
 * GET /api/badge/stats
 * Statistiques des badges
 */
router.get('/stats', requireEmployee, badgeController.getStats);

export default router;
