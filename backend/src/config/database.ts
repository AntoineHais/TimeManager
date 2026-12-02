import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = process.env.DATABASE_PATH || './database/timemanager.db';
const SCHEMA_PATH = path.join(__dirname, '../../database/schema.sql');

let db: Database.Database | null = null;

/**
 * Initialise la connexion à la base de données
 */
export const initDatabase = (): Database.Database => {
  if (db) {
    return db;
  }

  // Créer le dossier database s'il n'existe pas
  const dbDir = path.dirname(DB_PATH);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  // Créer la connexion
  db = new Database(DB_PATH, {
    verbose: process.env.NODE_ENV === 'development' ? console.log : undefined
  });

  // Activer les foreign keys
  db.pragma('foreign_keys = ON');

  console.log(`✅ Database connected: ${DB_PATH}`);

  return db;
};

/**
 * Exécute le schéma SQL pour créer les tables
 */
export const runMigrations = (): void => {
  const database = getDatabase();

  if (!fs.existsSync(SCHEMA_PATH)) {
    throw new Error(`Schema file not found: ${SCHEMA_PATH}`);
  }

  const schema = fs.readFileSync(SCHEMA_PATH, 'utf-8');
  
  try {
    database.exec(schema);
    console.log('✅ Database migrations completed');
  } catch (error) {
    console.error('❌ Error running migrations:', error);
    throw error;
  }
};

/**
 * Retourne l'instance de la base de données
 */
export const getDatabase = (): Database.Database => {
  if (!db) {
    return initDatabase();
  }
  return db;
};

/**
 * Ferme la connexion à la base de données
 */
export const closeDatabase = (): void => {
  if (db) {
    db.close();
    db = null;
    console.log('✅ Database connection closed');
  }
};

export default {
  initDatabase,
  runMigrations,
  getDatabase,
  closeDatabase
};