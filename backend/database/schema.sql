-- ============================================
-- TIMEMANAGER DATABASE SCHEMA
-- ============================================

-- Table des équipes
CREATE TABLE IF NOT EXISTS teams (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name VARCHAR(100) NOT NULL UNIQUE,
  type VARCHAR(20) NOT NULL CHECK(type IN ('DAY', 'NIGHT')),
  manager_id INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Table des utilisateurs
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK(role IN ('EMPLOYEE', 'MANAGER', 'ADMIN')),
  team_id INTEGER,
  is_active BOOLEAN DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE SET NULL
);

-- Table des badges (événements bruts)
CREATE TABLE IF NOT EXISTS badges (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  type VARCHAR(10) NOT NULL CHECK(type IN ('IN', 'OUT')),
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Table des sessions de travail (calculées)
CREATE TABLE IF NOT EXISTS work_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  badge_in_id INTEGER NOT NULL,
  badge_out_id INTEGER,
  start_time DATETIME NOT NULL,
  end_time DATETIME,
  duration_minutes INTEGER,
  is_complete BOOLEAN DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (badge_in_id) REFERENCES badges(id) ON DELETE CASCADE,
  FOREIGN KEY (badge_out_id) REFERENCES badges(id) ON DELETE CASCADE
);

-- ============================================
-- INDEX POUR OPTIMISATION
-- ============================================

-- Index sur badges pour requêtes fréquentes
CREATE INDEX IF NOT EXISTS idx_badges_user_timestamp ON badges(user_id, timestamp);
CREATE INDEX IF NOT EXISTS idx_badges_type ON badges(type);

-- Index sur work_sessions pour statistiques
CREATE INDEX IF NOT EXISTS idx_sessions_user_date ON work_sessions(user_id, start_time);
CREATE INDEX IF NOT EXISTS idx_sessions_complete ON work_sessions(is_complete);
CREATE INDEX IF NOT EXISTS idx_sessions_user_complete ON work_sessions(user_id, is_complete);

-- Index sur users
CREATE INDEX IF NOT EXISTS idx_users_team ON users(team_id);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- ============================================
-- TRIGGERS POUR UPDATED_AT
-- ============================================

-- Trigger pour users
CREATE TRIGGER IF NOT EXISTS update_users_timestamp 
AFTER UPDATE ON users
FOR EACH ROW
BEGIN
  UPDATE users SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- Trigger pour teams
CREATE TRIGGER IF NOT EXISTS update_teams_timestamp 
AFTER UPDATE ON teams
FOR EACH ROW
BEGIN
  UPDATE teams SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- Trigger pour work_sessions
CREATE TRIGGER IF NOT EXISTS update_sessions_timestamp 
AFTER UPDATE ON work_sessions
FOR EACH ROW
BEGIN
  UPDATE work_sessions SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- ============================================
-- DONNÉES DE TEST (OPTIONNEL)
-- ============================================

-- Insérer une équipe de jour
INSERT OR IGNORE INTO teams (id, name, type) VALUES (1, 'Équipe Jour', 'DAY');

-- Insérer une équipe de nuit
INSERT OR IGNORE INTO teams (id, name, type) VALUES (2, 'Équipe Nuit', 'NIGHT');

-- Insérer un admin (password: admin123)
-- Hash bcrypt pour "admin123": $2b$10$rZ5VHh8xKj5YKj5YKj5YKu5YKj5YKj5YKj5YKj5YKj5YKj5YKj5YK
INSERT OR IGNORE INTO users (id, email, password_hash, first_name, last_name, role, team_id) 
VALUES (
  1, 
  'admin@timemanager.com', 
  '$2b$10$rZ5VHh8xKj5YKj5YKj5YKu5YKj5YKj5YKj5YKj5YKj5YKj5YKj5YK',
  'Admin',
  'System',
  'ADMIN',
  NULL
);