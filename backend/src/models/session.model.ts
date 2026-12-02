import { DatabaseModel } from './database.model';
import { WorkSession, WorkSessionWithDetails } from '../types';

export class SessionModel extends DatabaseModel {
  /**
   * Trouve une session par ID
   */
  findById(id: number): WorkSession | null {
    const stmt = this.db.prepare('SELECT * FROM work_sessions WHERE id = ?');
    const session = stmt.get(id) as WorkSession | undefined;
    return session || null;
  }

  /**
   * Trouve toutes les sessions d'un utilisateur
   */
  findByUserId(userId: number, limit?: number): WorkSession[] {
    let query = 'SELECT * FROM work_sessions WHERE user_id = ? ORDER BY start_time DESC';
    if (limit) {
      query += ` LIMIT ${limit}`;
    }
    const stmt = this.db.prepare(query);
    return stmt.all(userId) as WorkSession[];
  }

  /**
   * Trouve la session ouverte d'un utilisateur (non complétée)
   */
  findOpenSessionByUserId(userId: number): WorkSession | null {
    const stmt = this.db.prepare(`
      SELECT * FROM work_sessions 
      WHERE user_id = ? AND is_complete = 0 
      ORDER BY start_time DESC 
      LIMIT 1
    `);
    const session = stmt.get(userId) as WorkSession | undefined;
    return session || null;
  }

  /**
   * Trouve les sessions complétées d'un utilisateur sur une période
   */
  findCompletedByUserIdAndDateRange(userId: number, startDate: string, endDate: string): WorkSession[] {
    const stmt = this.db.prepare(`
      SELECT * FROM work_sessions 
      WHERE user_id = ? 
        AND is_complete = 1
        AND start_time >= ? 
        AND start_time <= ?
      ORDER BY start_time ASC
    `);
    return stmt.all(userId, startDate, endDate) as WorkSession[];
  }

  /**
   * Trouve toutes les sessions d'une équipe sur une période
   */
  findByTeamIdAndDateRange(teamId: number, startDate: string, endDate: string): WorkSessionWithDetails[] {
    const stmt = this.db.prepare(`
      SELECT 
        ws.*,
        u.first_name as user_first_name,
        u.last_name as user_last_name,
        u.email as user_email
      FROM work_sessions ws
      JOIN users u ON ws.user_id = u.id
      WHERE u.team_id = ?
        AND ws.start_time >= ?
        AND ws.start_time <= ?
      ORDER BY ws.start_time DESC
    `);
    return stmt.all(teamId, startDate, endDate) as WorkSessionWithDetails[];
  }

  /**
   * Crée une nouvelle session
   */
  create(userId: number, badgeInId: number, startTime: string): WorkSession {
    const stmt = this.db.prepare(`
      INSERT INTO work_sessions (user_id, badge_in_id, start_time, is_complete)
      VALUES (?, ?, ?, 0)
    `);

    const result = stmt.run(userId, badgeInId, startTime);

    const session = this.findById(result.lastInsertRowid as number);
    if (!session) {
      throw new Error('Failed to create work session');
    }

    return session;
  }

  /**
   * Ferme une session (badge OUT)
   */
  closeSession(sessionId: number, badgeOutId: number, endTime: string): WorkSession | null {
    // Calculer la durée en minutes
    const session = this.findById(sessionId);
    if (!session) {
      return null;
    }

    const start = new Date(session.start_time);
    const end = new Date(endTime);
    const durationMinutes = Math.floor((end.getTime() - start.getTime()) / (1000 * 60));

    const stmt = this.db.prepare(`
      UPDATE work_sessions 
      SET badge_out_id = ?, 
          end_time = ?, 
          duration_minutes = ?, 
          is_complete = 1
      WHERE id = ?
    `);

    stmt.run(badgeOutId, endTime, durationMinutes, sessionId);

    return this.findById(sessionId);
  }

  /**
   * Calcule le total des heures travaillées pour un utilisateur sur une période
   */
  getTotalMinutesByUserIdAndDateRange(userId: number, startDate: string, endDate: string): number {
    const stmt = this.db.prepare(`
      SELECT COALESCE(SUM(duration_minutes), 0) as total
      FROM work_sessions
      WHERE user_id = ?
        AND is_complete = 1
        AND start_time >= ?
        AND start_time <= ?
    `);
    const result = stmt.get(userId, startDate, endDate) as { total: number };
    return result.total;
  }

  /**
   * Compte les sessions complétées pour un utilisateur
   */
  countCompletedByUserId(userId: number): number {
    const stmt = this.db.prepare('SELECT COUNT(*) as count FROM work_sessions WHERE user_id = ? AND is_complete = 1');
    const result = stmt.get(userId) as { count: number };
    return result.count;
  }
}

export default SessionModel;