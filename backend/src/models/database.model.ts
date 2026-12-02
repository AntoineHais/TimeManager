import { getDatabase, runMigrations } from '../config/database';
import Database from 'better-sqlite3';

export class DatabaseModel {
  protected db: Database.Database;

  constructor() {
    this.db = getDatabase();
  }

  /**
   * Initialise la base de données (à appeler au démarrage)
   */
  static initialize(): void {
    runMigrations();
  }
}

export default DatabaseModel;