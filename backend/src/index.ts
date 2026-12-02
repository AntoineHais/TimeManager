import dotenv from 'dotenv';
import app from './app';
import { initDatabase, runMigrations } from './config/database';
import logger from './utils/logger.util';

// Charger les variables d'environnement
dotenv.config({ path: '.env.development' });

const PORT = process.env.PORT || 5000;

/**
 * Démarrage du serveur
 */
const startServer = async () => {
  try {
    // Initialiser la base de données
    logger.info('Initializing database...');
    initDatabase();
    runMigrations();
    logger.info('Database initialized successfully');

    // Démarrer le serveur
    app.listen(PORT, () => {
      logger.info(`Server is running on port ${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
      logger.info(`API available at: http://localhost:${PORT}/api`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Gestion des erreurs non gérées
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

// Démarrer
startServer();
