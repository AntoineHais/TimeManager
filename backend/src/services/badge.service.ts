import { BadgeModel, SessionModel, UserModel } from '../models';
import { Badge, BadgeType, WorkSession } from '../types';
import logger from '../utils/logger.util';

export class BadgeService {
  private badgeModel: BadgeModel;
  private sessionModel: SessionModel;
  private userModel: UserModel;

  constructor() {
    this.badgeModel = new BadgeModel();
    this.sessionModel = new SessionModel();
    this.userModel = new UserModel();
  }

  /**
   * Badge IN - Entrée d'un utilisateur
   */
  async badgeIn(userId: number): Promise<{ badge: Badge; session: WorkSession }> {
    try {
      // 1. Vérifier que l'utilisateur existe et est actif
      const user = this.userModel.findById(userId);
      if (!user || !user.is_active) {
        throw new Error('User not found or inactive');
      }

      // 2. Vérifier qu'il n'y a pas déjà une session ouverte
      const openSession = this.sessionModel.findOpenSessionByUserId(userId);
      if (openSession) {
        throw new Error('A session is already open. Please badge OUT first.');
      }

      // 3. Créer le badge IN
      const badge = this.badgeModel.create(userId, BadgeType.IN);

      // 4. Créer la work_session
      const session = this.sessionModel.create(
        userId,
        badge.id,
        badge.timestamp
      );

      logger.info(`User ${user.email} badged IN at ${badge.timestamp}`);

      return { badge, session };
    } catch (error) {
      logger.error('Badge IN error:', error);
      throw error;
    }
  }

  /**
   * Badge OUT - Sortie d'un utilisateur
   */
  async badgeOut(userId: number): Promise<{ badge: Badge; session: WorkSession }> {
    try {
      // 1. Vérifier que l'utilisateur existe et est actif
      const user = this.userModel.findById(userId);
      if (!user || !user.is_active) {
        throw new Error('User not found or inactive');
      }

      // 2. Vérifier qu'il y a bien une session ouverte
      const openSession = this.sessionModel.findOpenSessionByUserId(userId);
      if (!openSession) {
        throw new Error('No open session found. Please badge IN first.');
      }

      // 3. Créer le badge OUT
      const badge = this.badgeModel.create(userId, BadgeType.OUT);

      // 4. Fermer la work_session
      const session = this.sessionModel.closeSession(
        openSession.id,
        badge.id,
        badge.timestamp
      );

      if (!session) {
        throw new Error('Failed to close session');
      }

      logger.info(
        `User ${user.email} badged OUT at ${badge.timestamp} ` +
        `(duration: ${session.duration_minutes} min)`
      );

      return { badge, session };
    } catch (error) {
      logger.error('Badge OUT error:', error);
      throw error;
    }
  }

  /**
   * Récupère l'historique des badges d'un utilisateur
   */
  getBadgeHistory(userId: number, limit?: number): Badge[] {
    return this.badgeModel.findByUserId(userId, limit);
  }

  /**
   * Récupère le dernier badge d'un utilisateur
   */
  getLastBadge(userId: number): Badge | null {
    return this.badgeModel.findLastByUserId(userId);
  }

  /**
   * Récupère la session en cours d'un utilisateur (si elle existe)
   */
  getCurrentSession(userId: number): WorkSession | null {
    return this.sessionModel.findOpenSessionByUserId(userId);
  }

  /**
   * Vérifie si un utilisateur a une session ouverte
   */
  hasOpenSession(userId: number): boolean {
    const session = this.sessionModel.findOpenSessionByUserId(userId);
    return session !== null;
  }

  /**
   * Récupère les badges sur une période
   */
  getBadgesByDateRange(userId: number, startDate: string, endDate: string): Badge[] {
    return this.badgeModel.findByUserIdAndDateRange(userId, startDate, endDate);
  }

  /**
   * Statistiques des badges
   */
  getBadgeStats(userId: number): {
    totalBadges: number;
    totalIn: number;
    totalOut: number;
  } {
    const totalBadges = this.badgeModel.countByUserId(userId);
    const totalIn = this.badgeModel.countByUserIdAndType(userId, BadgeType.IN);
    const totalOut = this.badgeModel.countByUserIdAndType(userId, BadgeType.OUT);

    return {
      totalBadges,
      totalIn,
      totalOut
    };
  }
}

export default BadgeService;
