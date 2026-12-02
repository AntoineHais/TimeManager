import { Request, Response, NextFunction } from 'express';
import { isValidEmail, isValidPassword, isValidName, sanitizeString } from '../utils/validator.util';

/**
 * Valide les données de login
 */
export const validateLogin = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_MISSING_FIELDS',
        message: 'Email and password are required'
      }
    });
    return;
  }

  if (!isValidEmail(email)) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_INVALID_EMAIL',
        message: 'Invalid email format'
      }
    });
    return;
  }

  next();
};

/**
 * Valide les données d'enregistrement
 */
export const validateRegister = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { email, password, first_name, last_name, role } = req.body;

  // Champs requis
  if (!email || !password || !first_name || !last_name || !role) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_MISSING_FIELDS',
        message: 'All fields are required'
      }
    });
    return;
  }

  // Validation email
  if (!isValidEmail(email)) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_INVALID_EMAIL',
        message: 'Invalid email format'
      }
    });
    return;
  }

  // Validation mot de passe
  if (!isValidPassword(password)) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_WEAK_PASSWORD',
        message: 'Password must be at least 8 characters with letters and numbers'
      }
    });
    return;
  }

  // Validation noms
  if (!isValidName(first_name) || !isValidName(last_name)) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_INVALID_NAME',
        message: 'Names must be 2-100 characters and contain only letters'
      }
    });
    return;
  }

  // Sanitize inputs
  req.body.email = sanitizeString(email);
  req.body.first_name = sanitizeString(first_name);
  req.body.last_name = sanitizeString(last_name);

  next();
};

/**
 * Valide le changement de mot de passe
 */
export const validateChangePassword = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_MISSING_FIELDS',
        message: 'Old and new passwords are required'
      }
    });
    return;
  }

  if (!isValidPassword(newPassword)) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_WEAK_PASSWORD',
        message: 'New password must be at least 8 characters with letters and numbers'
      }
    });
    return;
  }

  next();
};

export default {
  validateLogin,
  validateRegister,
  validateChangePassword
};
