import { TeamModel, UserModel } from '../models';
import { TeamType } from '../types';
import logger from '../utils/logger.util';

export class TeamService {
  private teamModel: TeamModel;
  private userModel: UserModel;

  constructor() {
    this.teamModel = new TeamModel();
    this.userModel = new UserModel();
  }

  getAllTeams() {
    return this.teamModel.findAll();
  }

  getTeamById(teamId: number) {
    return this.teamModel.findById(teamId);
  }

  createTeam(name: string, type: TeamType, managerId: number | null = null) {
    const existingTeam = this.teamModel.findByName(name);
    if (existingTeam) {
      throw new Error('Team name already exists');
    }

    if (managerId) {
      const manager = this.userModel.findById(managerId);
      if (!manager) {
        throw new Error('Manager not found');
      }
    }

    const team = this.teamModel.create(name, type, managerId ?? undefined);
    logger.info(`Team created: ${team.name} (ID: ${team.id})`);
    return team;
  }

  updateTeam(teamId: number, updates: { name?: string; type?: TeamType; manager_id?: number | null }) {
    const team = this.teamModel.findById(teamId);
    if (!team) {
      return null;
    }

    if (updates.name && updates.name !== team.name) {
      const existingTeam = this.teamModel.findByName(updates.name);
      if (existingTeam) {
        throw new Error('Team name already exists');
      }
    }

    if (updates.manager_id) {
      const manager = this.userModel.findById(updates.manager_id);
      if (!manager) {
        throw new Error('Manager not found');
      }
    }

    const updatedTeam = this.teamModel.update(teamId, updates);
    logger.info(`Team updated: ${updatedTeam?.name} (ID: ${teamId})`);
    return updatedTeam;
  }

  deleteTeam(teamId: number): boolean {
    const team = this.teamModel.findById(teamId);
    if (!team) {
      return false;
    }

    const usersInTeam = this.userModel.findByTeamId(teamId);
    if (usersInTeam.length > 0) {
      throw new Error('Cannot delete team with assigned users');
    }

    const deleted = this.teamModel.delete(teamId);
    if (deleted) {
      logger.info(`Team deleted: ${team.name} (ID: ${teamId})`);
    }
    return deleted;
  }
}

export default TeamService;
