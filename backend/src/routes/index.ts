import { Router } from 'express';
import authRoutes from './auth.routes';
import badgeRoutes from './badge.routes';
import userRoutes from './user.routes';
import sessionRoutes from './session.routes';
import statsRoutes from './stats.routes';

const router = Router();

/**
 * Routes d'authentification
 */
router.use('/auth', authRoutes);

/**
 * Routes de badge
 */
router.use('/badge', badgeRoutes);

/**
 * Routes des utilisateurs
 */
router.use('/users', userRoutes);

/**
 * Routes des sessions
 */
router.use('/sessions', sessionRoutes);

/**
 * Routes des statistiques
 */
router.use('/stats', statsRoutes);

/**
 * Route de santé (health check)
 */
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
    endpoints: {
      auth: '/api/auth',
      badge: '/api/badge',
      users: '/api/users',
      sessions: '/api/sessions',
      stats: '/api/stats'
    }
  });
});

export default router;
