import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger.util';

/**
 * Middleware de logging des requêtes HTTP
 */
export const loggerMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const startTime = Date.now();

  // Logger après la réponse
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const logMessage = `method} ${req.url} ${res.statusCode} - ${duration}ms`;

    if (res.statusCode >= 500) {
      logger.error(logMessage);
    } else if (res.statusCode >= 400) {
      logger.warn(logMessage);
    } else {
      logger.info(logMessage);
    }
  });

  next();
};

export default loggerMiddleware;
