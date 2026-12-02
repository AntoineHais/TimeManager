/**
 * Valide un email
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Valide un mot de passe (min 8 caractères, 1 lettre, 1 chiffre)
 */
export const isValidPassword = (password: string): boolean => {
  if (password.length < 8) {
    return false;
  }
  
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  
  return hasLetter && hasNumber;
};

/**
 * Valide un nom (2-100 caractères, lettres uniquement)
 */
export const isValidName = (name: string): boolean => {
  if (name.length < 2 || name.length > 100) {
    return false;
  }
  
  // Accepte les lettres, espaces, tirets et apostrophes
  const nameRegex = /^[a-zA-ZÀ-ÿ\s'-]+$/;
  return nameRegex.test(name);
};

/**
 * Nettoie une chaîne de caractères (trim + suppression des caractères dangereux)
 */
export const sanitizeString = (str: string): string => {
  return str.trim().replace(/[<>]/g, '');
};

/**
 * Valide un ID (nombre positif)
 */
export const isValidId = (id: any): boolean => {
  const numId = Number(id);
  return !isNaN(numId) && numId > 0 && Number.isInteger(numId);
};

export default {
  isValidEmail,
  isValidPassword,
  isValidName,
  sanitizeString,
  isValidId
};
