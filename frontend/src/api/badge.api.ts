import api from './axios.config';
import { BadgeResponse, WorkSession } from '../types';

export const badgeAPI = {
  /**
   * Badge IN
   */
  badgeIn: async (): Promise<{ badge: any; session: WorkSession }> => {
    const response = await api.post<BadgeResponse>('/badge/in');
    return response.data.data;
  },

  /**
   * Badge OUT
   */
  badgeOut: async (): Promise<{ badge: any; session: WorkSession }> => {
    const response = await api.post<BadgeResponse>('/badge/out');
    return response.data.data;
  },

  /**
   * Récupérer la session en cours
   */
  getCurrentSession: async (): Promise<{ hasOpenSession: boolean; session: WorkSession | null }> => {
    const response = await api.get('/badge/current');
    return response.data.data;
  },

  /**
   * Récupérer l'historique des badges
   */
  getHistory: async (limit: number = 50): Promise<any[]> => {
    const response = await api.get(`/badge/history?limit=${limit}`);
    return response.data.data.badges;
  },

  /**
   * Récupérer les stats de badge
   */
  getStats: async (): Promise<any> => {
    const response = await api.get('/badge/stats');
    return response.data.data;
  },
};

export default badgeAPI;
