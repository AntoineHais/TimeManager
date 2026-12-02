import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger.util';

/**
 * Middleware de gestion des erreurs globales
 */
export const errorMiddleware = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Logger l'erreur
  logger.error('Error occurred:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip
  });

  // Déterminer le code de statut
  const statusCode = err.statusCode || 500;

  // Déterminer le code d'erreur
  let errorCode = err.code || 'INTERNAL_ERROR';
  let errorMessage = err.message || 'An unexpected error occurred';

  // Erreurs de validation
  if (err.name === 'ValidationError') {
    errorCode = 'VALIDATION_ERROR';
    errorMessage = err.message;
  }

  // Erreurs de base de données
  if (err.code === 'SQLITE_CONSTRAINT') {
    errorCode = 'DATABASE_CONSTRAINT';
    errorMessage = 'Database constraint violation';
  }

  // En production, ne pas exposer les détails de l'erreur
  if (process.env.NODE_ENV === 'production' && statusCode === 500) {
    errorMessage = 'Internal server error';
  }

  res.status(statusCode).json({
    success: false,
    error: {
      code: errorCode,
      message: errorMessage,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    }
  });
};

export default errorMiddleware;
