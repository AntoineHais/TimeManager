import { DatabaseModel } from './database.model';
import { Badge, BadgeType } from '../types';

export class BadgeModel extends DatabaseModel {
  /**
   * Trouve un badge par ID
   */
  findById(id: number): Badge | null {
    const stmt = this.db.prepare('SELECT * FROM badges WHERE id = ?');
    const badge = stmt.get(id) as Badge | undefined;
    return badge || null;
  }

  /**
   * Trouve tous les badges d'un utilisateur
   */
  findByUserId(userId: number, limit?: number): Badge[] {
    let query = 'SELECT * FROM badges WHERE user_id = ? ORDER BY timestamp DESC';
    if (limit) {
      query += ` LIMIT ${limit}`;
    }
    const stmt = this.db.prepare(query);
    return stmt.all(userId) as Badge[];
  }

  /**
   * Trouve le dernier badge d'un utilisateur
   */
  findLastByUserId(userId: number): Badge | null {
    const stmt = this.db.prepare(`
      SELECT * FROM badges 
      WHERE user_id = ? 
      ORDER BY timestamp DESC 
      LIMIT 1
    `);
    const badge = stmt.get(userId) as Badge | undefined;
    return badge || null;
  }

  /**
   * Trouve les badges d'un utilisateur sur une période
   */
  findByUserIdAndDateRange(userId: number, startDate: string, endDate: string): Badge[] {
    const stmt = this.db.prepare(`
      SELECT * FROM badges 
      WHERE user_id = ? 
        AND timestamp >= ? 
        AND timestamp <= ?
      ORDER BY timestamp ASC
    `);
    return stmt.all(userId, startDate, endDate) as Badge[];
  }

  /**
   * Crée un nouveau badge
   */
  create(userId: number, type: BadgeType, timestamp?: string): Badge {
    const stmt = this.db.prepare(`
      INSERT INTO badges (user_id, type, timestamp)
      VALUES (?, ?, ?)
    `);

    const result = stmt.run(
      userId,
      type,
      timestamp || new Date().toISOString()
    );

    const badge = this.findById(result.lastInsertRowid as number);
    if (!badge) {
      throw new Error('Failed to create badge');
    }

    return badge;
  }

  /**
   * Compte les badges d'un utilisateur
   */
  countByUserId(userId: number): number {
    const stmt = this.db.prepare('SELECT COUNT(*) as count FROM badges WHERE user_id = ?');
    const result = stmt.get(userId) as { count: number };
    return result.count;
  }

  /**
   * Compte les badges par type pour un utilisateur
   */
  countByUserIdAndType(userId: number, type: BadgeType): number {
    const stmt = this.db.prepare('SELECT COUNT(*) as count FROM badges WHERE user_id = ? AND type = ?');
    const result = stmt.get(userId, type) as { count: number };
    return result.count;
  }
}

export default BadgeModel;