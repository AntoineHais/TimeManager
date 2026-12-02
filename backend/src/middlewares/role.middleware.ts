import { Request, Response, NextFunction } from 'express';
import { UserRole } from '../types';
import logger from '../utils/logger.util';

/**
 * Hiérarchie des rôles (du plus élevé au plus bas)
 */
const roleHierarchy: Record<UserRole, number> = {
  [UserRole.ADMIN]: 3,
  [UserRole.MANAGER]: 2,
  [UserRole.EMPLOYEE]: 1
};

/**
 * Middleware de vérification de rôle
 * Vérifie que l'utilisateur a au moins le rôle requis
 */
export const requireRole = (...allowedRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: {
            code: 'AUTH_REQUIRED',
            message: 'Authentication required'
          }
        });
        return;
      }

      const userRole = req.user.role;
      const userRoleLevel = roleHierarchy[userRole];

      // Vérifier si le rôle de l'utilisateur est dans les rôles autorisés
      const hasPermission = allowedRoles.some(role => {
        const requiredLevel = roleHierarchy[role];
        return userRoleLevel >= requiredLevel;
      });

      if (!hasPermission) {
        logger.warn(
          `Access denied: User ${req.user.email} (role: ${userRole}) ` +
          `attempted to access resource requiring roles: ${allowedRoles.join(', ')}`
        );

        res.status(403).json({
          success: false,
          error: {
            code: 'PERMISSION_DENIED',
            message: 'Insufficient permissions'
          }
        });
        return;
      }

      next();
    } catch (error) {
      logger.error('Role middleware error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'ROLE_CHECK_ERROR',
          message: 'Error checking permissions'
        }
      });
    }
  };
};

/**
 * Raccourcis pour les rôles courants
 */
export const requireEmployee = requireRole(UserRole.EMPLOYEE, UserRole.MANAGER, UserRole.ADMIN);
export const requireManager = requireRole(UserRole.MANAGER, UserRole.ADMIN);
export const requireAdmin = requireRole(UserRole.ADMIN);

export default requireRole;
