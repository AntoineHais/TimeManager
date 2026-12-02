import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { requireAdmin, requireManager } from '../middlewares/role.middleware';

const router = Router();
const userController = new UserController();

// Toutes les routes nécessitent d'être connecté
router.use(authMiddleware);

/**
 * GET /api/users/stats
 * Statistiques des utilisateurs (ADMIN)
 */
router.get('/stats', requireAdmin, userController.getUserStats);

/**
 * GET /api/users/team/:teamId
 * Utilisateurs d'une équipe (MANAGER+)
 */
router.get('/team/:teamId', requireManager, userController.getUsersByTeam);

/**
 * GET /api/users
 * Liste tous les utilisateurs (ADMIN)
 */
router.get('/', requireAdmin, userController.getAllUsers);

/**
 * GET /api/users/:id
 * Détails d'un utilisateur
 */
router.get('/:id', userController.getUserById);

/**
 * POST /api/users
 * Créer un utilisateur (ADMIN)
 */
router.post('/', requireAdmin, userController.createUser);

/**
 * PUT /api/users/:id
 * Modifier un utilisateur (ADMIN)
 */
router.put('/:id', requireAdmin, userController.updateUser);

/**
 * PATCH /api/users/:id/toggle-status
 * Activer/Désactiver un utilisateur (ADMIN)
 */
router.patch('/:id/toggle-status', requireAdmin, userController.toggleUserStatus);

/**
 * DELETE /api/users/:id
 * Supprimer un utilisateur (ADMIN)
 */
router.delete('/:id', requireAdmin, userController.deleteUser);

export default router;
