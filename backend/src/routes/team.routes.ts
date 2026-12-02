import { Router } from 'express';
import { TeamController } from '../controllers/team.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { requireAdmin } from '../middlewares/role.middleware';

const router = Router();
const teamController = new TeamController();

router.use(authMiddleware);

router.get('/', teamController.getAllTeams);
router.get('/:id', teamController.getTeamById);
router.post('/', requireAdmin, teamController.createTeam);
router.put('/:id', requireAdmin, teamController.updateTeam);
router.delete('/:id', requireAdmin, teamController.deleteTeam);

export default router;
