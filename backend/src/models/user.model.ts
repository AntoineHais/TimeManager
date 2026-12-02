import { DatabaseModel } from './database.model';
import { User, UserDTO, CreateUserInput, UpdateUserInput, UserRole, Team } from '../types';

export class UserModel extends DatabaseModel {
  /**
   * Trouve un utilisateur par email
   */
  findByEmail(email: string): User | null {
    const stmt = this.db.prepare('SELECT * FROM users WHERE email = ?');
    const user = stmt.get(email) as User | undefined;
    return user || null;
  }

  /**
   * Trouve un utilisateur par ID
   */
  findById(id: number): User | null {
    const stmt = this.db.prepare('SELECT * FROM users WHERE id = ?');
    const user = stmt.get(id) as User | undefined;
    return user || null;
  }

  /**
   * Trouve tous les utilisateurs
   */
  findAll(): User[] {
    const stmt = this.db.prepare('SELECT * FROM users ORDER BY created_at DESC');
    return stmt.all() as User[];
  }

  /**
   * Trouve tous les utilisateurs d'une équipe
   */
  findByTeamId(teamId: number): User[] {
    const stmt = this.db.prepare('SELECT * FROM users WHERE team_id = ?');
    return stmt.all(teamId) as User[];
  }

  /**
   * Trouve tous les utilisateurs avec un rôle spécifique
   */
  findByRole(role: UserRole): User[] {
    const stmt = this.db.prepare('SELECT * FROM users WHERE role = ?');
    return stmt.all(role) as User[];
  }

    /**
   * Crée un nouvel utilisateur avec un hash déjà calculé (usage interne)
   */
  createWithHash(input: {
    email: string;
    password_hash: string;
    first_name: string;
    last_name: string;
    role: UserRole;
    team_id?: number | null;
  }): User {
    const stmt = this.db.prepare(`
      INSERT INTO users (email, password_hash, first_name, last_name, role, team_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      input.email,
      input.password_hash,
      input.first_name,
      input.last_name,
      input.role,
      input.team_id || null
    );

    const user = this.findById(result.lastInsertRowid as number);
    if (!user) {
      throw new Error('Failed to create user');
    }

    return user;
  }

  /**
   * Crée un nouvel utilisateur (sera utilisé par le service avec bcrypt)
   */
  create(input: CreateUserInput & { password_hash: string }): User {
    return this.createWithHash({
      email: input.email,
      password_hash: input.password_hash,
      first_name: input.first_name,
      last_name: input.last_name,
      role: input.role,
      team_id: input.team_id
    });
  }


  /**
   * Met à jour un utilisateur
   */
  update(id: number, input: UpdateUserInput): User | null {
    const fields: string[] = [];
    const values: any[] = [];

    if (input.email !== undefined) {
      fields.push('email = ?');
      values.push(input.email);
    }
    if (input.first_name !== undefined) {
      fields.push('first_name = ?');
      values.push(input.first_name);
    }
    if (input.last_name !== undefined) {
      fields.push('last_name = ?');
      values.push(input.last_name);
    }
    if (input.role !== undefined) {
      fields.push('role = ?');
      values.push(input.role);
    }
    if (input.team_id !== undefined) {
      fields.push('team_id = ?');
      values.push(input.team_id);
    }
    if (input.is_active !== undefined) {
      fields.push('is_active = ?');
      values.push(input.is_active ? 1 : 0);
    }

    if (fields.length === 0) {
      return this.findById(id);
    }

    values.push(id);

    const stmt = this.db.prepare(`
      UPDATE users SET ${fields.join(', ')} WHERE id = ?
    `);

    stmt.run(...values);

    return this.findById(id);
  }

  /**
   * Supprime un utilisateur
   */
  delete(id: number): boolean {
    const stmt = this.db.prepare('DELETE FROM users WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }

  /**
   * Met à jour le mot de passe d'un utilisateur
   */
  updatePassword(id: number, password_hash: string): boolean {
    const stmt = this.db.prepare('UPDATE users SET password_hash = ? WHERE id = ?');
    const result = stmt.run(password_hash, id);
    return result.changes > 0;
  }

  /**
   * Convertit un User en UserDTO (sans password_hash)
   */
  toDTO(user: User): UserDTO {
    const { password_hash, ...userDTO } = user;
    return userDTO as UserDTO;
  }

  /**
   * Compte le nombre total d'utilisateurs
   */
  count(): number {
    const stmt = this.db.prepare('SELECT COUNT(*) as count FROM users');
    const result = stmt.get() as { count: number };
    return result.count;
  }

  /**
   * Compte les utilisateurs par rôle
   */
  countByRole(role: UserRole): number {
    const stmt = this.db.prepare('SELECT COUNT(*) as count FROM users WHERE role = ?');
    const result = stmt.get(role) as { count: number };
    return result.count;
  }
}

export default UserModel;