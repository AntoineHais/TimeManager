import { SessionModel, UserModel } from '../models';
import { WorkSession, WorkSessionWithDetails, UserRole } from '../types';
import logger from '../utils/logger.util';

export class SessionService {
  private sessionModel: SessionModel;
  private userModel: UserModel;

  constructor() {
    this.sessionModel = new SessionModel();
    this.userModel = new UserModel();
  }

  /**
   * Récupère les sessions d'un utilisateur
   */
  getUserSessions(
    userId: number,
    requesterId: number,
    requesterRole: UserRole,
    limit?: number
  ): WorkSession[] {
    // EMPLOYEE peut voir uniquement ses propres sessions
    if (requesterRole === UserRole.EMPLOYEE && requesterId !== userId) {
      throw new Error('Insufficient permissions');
    }

    // MANAGER peut voir les sessions de son équipe
    if (requesterRole === UserRole.MANAGER && requesterId !== userId) {
      const requester = this.userModel.findById(requesterId);
      const targetUser = this.userModel.findById(userId);

      if (!requester || !targetUser || requester.team_id !== targetUser.team_id) {
        throw new Error('Insufficient permissions');
      }
    }

    return this.sessionModel.findByUserId(userId, limit);
  }

  /**
   * Récupère les sessions complétées d'un utilisateur sur une période
   */
  getCompletedSessions(
    userId: number,
    startDate: string,
    endDate: string,
    requesterId: number,
    requesterRole: UserRole
  ): WorkSession[] {
    // Vérifications de permissions
    if (requesterRole === UserRole.EMPLOYEE && requesterId !== userId) {
      throw new Error('Insufficient permissions');
    }

    if (requesterRole === UserRole.MANAGER && requesterId !== userId) {
      const requester = this.userModel.findById(requesterId);
      const targetUser = this.userModel.findById(userId);

      if (!requester || !targetUser || requester.team_id !== targetUser.team_id) {
        throw new Error('Insufficient permissions');
      }
    }

    return this.sessionModel.findCompletedByUserIdAndDateRange(userId, startDate, endDate);
  }

  /**
   * Récupère les sessions d'une équipe sur une période
   */
  getTeamSessions(
    teamId: number,
    startDate: string,
    endDate: string,
    requesterId: number,
    requesterRole: UserRole
  ): WorkSessionWithDetails[] {
    // MANAGER peut voir uniquement son équipe
    if (requesterRole === UserRole.MANAGER) {
      const requester = this.userModel.findById(requesterId);
      if (!requester || requester.team_id !== teamId) {
        throw new Error('Insufficient permissions');
      }
    }

    return this.sessionModel.findByTeamIdAndDateRange(teamId, startDate, endDate);
  }

  /**
   * Calcule les heures totales travaillées pour un utilisateur
   */
  getTotalWorkMinutes(
    userId: number,
    startDate: string,
    endDate: string,
    requesterId: number,
    requesterRole: UserRole
  ): number {
    // Vérifications de permissions
    if (requesterRole === UserRole.EMPLOYEE && requesterId !== userId) {
      throw new Error('Insufficient permissions');
    }

    if (requesterRole === UserRole.MANAGER && requesterId !== userId) {
      const requester = this.userModel.findById(requesterId);
      const targetUser = this.userModel.findById(userId);

      if (!requester || !targetUser || requester.team_id !== targetUser.team_id) {
        throw new Error('Insufficient permissions');
      }
    }

    return this.sessionModel.getTotalMinutesByUserIdAndDateRange(userId, startDate, endDate);
  }

  /**
   * Récupère les statistiques de sessions pour un utilisateur
   */
  getUserSessionStats(
    userId: number,
    startDate: string,
    endDate: string,
    requesterId: number,
    requesterRole: UserRole
  ): {
    totalSessions: number;
    completedSessions: number;
    totalMinutes: number;
    totalHours: number;
    averageSessionMinutes: number;
    openSessions: number;
  } {
    // Vérifications de permissions
    if (requesterRole === UserRole.EMPLOYEE && requesterId !== userId) {
      throw new Error('Insufficient permissions');
    }

    if (requesterRole === UserRole.MANAGER && requesterId !== userId) {
      const requester = this.userModel.findById(requesterId);
      const targetUser = this.userModel.findById(userId);

      if (!requester || !targetUser || requester.team_id !== targetUser.team_id) {
        throw new Error('Insufficient permissions');
      }
    }

    const allSessions = this.sessionModel.findByUserId(userId);
    const completedSessions = this.sessionModel.findCompletedByUserIdAndDateRange(
      userId,
      startDate,
      endDate
    );
    const totalMinutes = this.sessionModel.getTotalMinutesByUserIdAndDateRange(
      userId,
      startDate,
      endDate
    );
    const openSessions = allSessions.filter(s => !s.is_complete).length;

    return {
      totalSessions: allSessions.length,
      completedSessions: completedSessions.length,
      totalMinutes,
      totalHours: Math.round((totalMinutes / 60) * 100) / 100,
      averageSessionMinutes:
        completedSessions.length > 0
          ? Math.round(totalMinutes / completedSessions.length)
          : 0,
      openSessions
    };
  }

  /**
   * Détecte les anomalies dans les sessions
   */
  detectAnomalies(userId: number): {
    openSessionsOlderThan24h: WorkSession[];
    sessionsLongerThan12h: WorkSession[];
  } {
    const sessions = this.sessionModel.findByUserId(userId, 100);
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    // Sessions ouvertes depuis plus de 24h
    const openSessionsOlderThan24h = sessions.filter(session => {
      if (!session.is_complete) {
        const sessionStart = new Date(session.start_time);
        return sessionStart < oneDayAgo;
      }
      return false;
    });

    // Sessions complétées de plus de 12h
    const sessionsLongerThan12h = sessions.filter(session => {
      return session.is_complete && session.duration_minutes && session.duration_minutes > 720;
    });

    return {
      openSessionsOlderThan24h,
      sessionsLongerThan12h
    };
  }

  /**
   * Récupère la session en cours d'un utilisateur
   */
  getCurrentSession(
    userId: number,
    requesterId: number,
    requesterRole: UserRole
  ): WorkSession | null {
    // Vérifications de permissions
    if (requesterRole === UserRole.EMPLOYEE && requesterId !== userId) {
      throw new Error('Insufficient permissions');
    }

    if (requesterRole === UserRole.MANAGER && requesterId !== userId) {
      const requester = this.userModel.findById(requesterId);
      const targetUser = this.userModel.findById(userId);

      if (!requester || !targetUser || requester.team_id !== targetUser.team_id) {
        throw new Error('Insufficient permissions');
      }
    }

    return this.sessionModel.findOpenSessionByUserId(userId);
  }

  /**
   * Compte les sessions complétées
   */
  countCompletedSessions(userId: number): number {
    return this.sessionModel.countCompletedByUserId(userId);
  }
}

export default SessionService;
