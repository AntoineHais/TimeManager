import { DatabaseModel } from './database.model';
import { Team, TeamType } from '../types';

export class TeamModel extends DatabaseModel {
  /**
   * Trouve une équipe par ID
   */
  findById(id: number): Team | null {
    const stmt = this.db.prepare('SELECT * FROM teams WHERE id = ?');
    const team = stmt.get(id) as Team | undefined;
    return team || null;
  }

  /**
   * Trouve toutes les équipes
   */
  findAll(): Team[] {
    const stmt = this.db.prepare('SELECT * FROM teams ORDER BY name ASC');
    return stmt.all() as Team[];
  }

  /**
   * Trouve une équipe par nom
   */
  findByName(name: string): Team | null {
    const stmt = this.db.prepare('SELECT * FROM teams WHERE name = ?');
    const team = stmt.get(name) as Team | undefined;
    return team || null;
  }

  /**
   * Trouve les équipes par type
   */
  findByType(type: TeamType): Team[] {
    const stmt = this.db.prepare('SELECT * FROM teams WHERE type = ?');
    return stmt.all(type) as Team[];
  }

  /**
   * Crée une nouvelle équipe
   */
  create(name: string, type: TeamType, managerId?: number): Team {
    const stmt = this.db.prepare(`
      INSERT INTO teams (name, type, manager_id)
      VALUES (?, ?, ?)
    `);

    const result = stmt.run(name, type, managerId || null);

    const team = this.findById(result.lastInsertRowid as number);
    if (!team) {
      throw new Error('Failed to create team');
    }

    return team;
  }

  /**
   * Met à jour une équipe
   */
  update(id: number, updates: { name?: string; type?: TeamType; manager_id?: number | null }): Team | null {
    const fields: string[] = [];
    const values: any[] = [];

    if (updates.name !== undefined) {
      fields.push('name = ?');
      values.push(updates.name);
    }
    if (updates.type !== undefined) {
      fields.push('type = ?');
      values.push(updates.type);
    }
    if (updates.manager_id !== undefined) {
      fields.push('manager_id = ?');
      values.push(updates.manager_id);
    }

    if (fields.length === 0) {
      return this.findById(id);
    }

    values.push(id);

    const stmt = this.db.prepare(`
      UPDATE teams SET ${fields.join(', ')} WHERE id = ?
    `);

    stmt.run(...values);

    return this.findById(id);
  }

  /**
   * Supprime une équipe
   */
  delete(id: number): boolean {
    const stmt = this.db.prepare('DELETE FROM teams WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }
}

export default TeamModel;