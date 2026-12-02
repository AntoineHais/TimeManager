import { Request, Response, NextFunction } from 'express';
import { TeamService } from '../services/team.service';

export class TeamController {
  private teamService: TeamService;

  constructor() {
    this.teamService = new TeamService();
  }

  getAllTeams = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const teams = this.teamService.getAllTeams();

      res.status(200).json({
        success: true,
        data: {
          teams,
          total: teams.length
        }
      });
    } catch (error) {
      next(error);
    }
  };

  getTeamById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const teamId = parseInt(req.params.id as string);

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

      const team = this.teamService.getTeamById(teamId);

      if (!team) {
        res.status(404).json({
          success: false,
          error: {
            code: 'TEAM_NOT_FOUND',
            message: 'Team not found'
          }
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: { team }
      });
    } catch (error) {
      next(error);
    }
  };

  createTeam = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { name, type, manager_id } = req.body;

      if (!name || !type) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_MISSING_FIELDS',
            message: 'Name and type are required'
          }
        });
        return;
      }

      const team = this.teamService.createTeam(name, type, manager_id || null);

      res.status(201).json({
        success: true,
        data: { team },
        message: 'Team created successfully'
      });
    } catch (error: any) {
      if (error.message === 'Team name already exists') {
        res.status(400).json({
          success: false,
          error: {
            code: 'TEAM_NAME_EXISTS',
            message: error.message
          }
        });
        return;
      }
      next(error);
    }
  };

  updateTeam = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const teamId = parseInt(req.params.id as string);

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

      const team = this.teamService.updateTeam(teamId, req.body);

      if (!team) {
        res.status(404).json({
          success: false,
          error: {
            code: 'TEAM_NOT_FOUND',
            message: 'Team not found'
          }
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: { team },
        message: 'Team updated successfully'
      });
    } catch (error: any) {
      if (error.message === 'Team name already exists') {
        res.status(400).json({
          success: false,
          error: {
            code: 'TEAM_NAME_EXISTS',
            message: error.message
          }
        });
        return;
      }
      next(error);
    }
  };

  deleteTeam = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const teamId = parseInt(req.params.id as string);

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

      const deleted = this.teamService.deleteTeam(teamId);

      if (!deleted) {
        res.status(404).json({
          success: false,
          error: {
            code: 'TEAM_NOT_FOUND',
            message: 'Team not found'
          }
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Team deleted successfully'
      });
    } catch (error: any) {
      if (error.message === 'Cannot delete team with assigned users') {
        res.status(400).json({
          success: false,
          error: {
            code: 'TEAM_HAS_USERS',
            message: error.message
          }
        });
        return;
      }
      next(error);
    }
  };
}

export default TeamController;
