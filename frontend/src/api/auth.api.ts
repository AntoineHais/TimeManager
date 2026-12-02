import api from './axios.config';
import { LoginCredentials, AuthResponse, User } from '../types';

export const authAPI = {
  /**
   * Connexion
   */
  login: async (credentials: LoginCredentials): Promise<User> => {
    const response = await api.post<AuthResponse>('/auth/login', credentials);
    return response.data.data.user;
  },

  /**
   * Déconnexion
   */
  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
  },

  /**
   * Récupérer l'utilisateur connecté
   */
  getCurrentUser: async (): Promise<User> => {
    const response = await api.get<AuthResponse>('/auth/me');
    return response.data.data.user;
  },

  /**
   * Rafraîchir le token
   */
  refreshToken: async (): Promise<void> => {
    await api.post('/auth/refresh');
  },

  /**
   * Changer le mot de passe
   */
  changePassword: async (oldPassword: string, newPassword: string): Promise<void> => {
    await api.post('/auth/change-password', { oldPassword, newPassword });
  },
};

export default authAPI;
