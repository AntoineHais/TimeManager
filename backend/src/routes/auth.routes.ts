import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validateLogin, validateChangePassword } from '../middlewares/validation.middleware';

const router = Router();
const authController = new AuthController();

/**
 * POST /api/auth/login
 * Connexion
 */
router.post('/login', validateLogin, authController.login);

/**
 * POST /api/auth/logout
 * Déconnexion (requiert authentification)
 */
router.post('/logout', authMiddleware, authController.logout);

/**
 * POST /api/auth/refresh
 * Rafraîchir les tokens
 */
router.post('/refresh', authController.refresh);

/**
 * GET /api/auth/me
 * Récupérer les infos de l'utilisateur connecté
 */
router.get('/me', authMiddleware, authController.getCurrentUser);

/**
 * POST /api/auth/change-password
 * Changer le mot de passe
 */
router.post('/change-password', authMiddleware, validateChangePassword, authController.changePassword);

export default router;
