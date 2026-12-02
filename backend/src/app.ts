import express, { Application } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { corsOptions } from './config/cors.config';
import { loggerMiddleware } from './middlewares/logger.middleware';
import { errorMiddleware } from './middlewares/error.middleware';
import routes from './routes';
import logger from './utils/logger.util';
import teamRoutes from './routes/team.routes';

const app: Application = express();

// ============================================
// SÉCURITÉ
// ============================================

// Helmet pour sécuriser les headers HTTP
app.use(helmet());

// CORS
app.use(cors(corsOptions));
app.use(cookieParser());

// Rate limiting (100 requêtes par 15 minutes)
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests, please try again later'
    }
  },
  standardHeaders: true,
  legacyHeaders: false
});

// app.use('/api', limiter); // Désactivé en dev

// ============================================
// MIDDLEWARES
// ============================================

app.use('/api/teams', teamRoutes);

// Parser JSON
app.use(express.json({ limit: '10mb' }));

// Parser URL-encoded
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Parser cookies
app.use(cookieParser());

// Logger HTTP
app.use(loggerMiddleware);

// ============================================
// ROUTES
// ============================================

// Routes API
app.use('/api', routes);

// Route racine
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'TimeManager API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth'
    }
  });
});

// 404 - Route non trouvée
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'ROUTE_NOT_FOUND',
      message: `Route ${req.method} ${req.path} not found`
    }
  });
});

// ============================================
// GESTION DES ERREURS
// ============================================

app.use(errorMiddleware);

export default app;




