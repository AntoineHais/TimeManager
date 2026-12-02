import api from './axios.config';
import { Stats, ChartData } from '../types';

export interface TeamKPIs {
  teamName: string;
  totalMembers: number;
  totalWorkHours: number;
  averageHoursPerMember: number;
  totalSessions: number;
  memberStats: Array<{
    userId: number;
    name: string;
    hours: number;
    sessions: number;
  }>;
}

export interface GlobalKPIs {
  totalUsers: number;
  totalTeams: number;
  totalWorkHours: number;
  totalSessions: number;
  averageHoursPerUser: number;
  usersByRole: {
    employees: number;
    managers: number;
    admins: number;
  };
  topUsers: Array<{
    userId: number;
    name: string;
    hours: number;
  }>;
}

export const statsAPI = {
  getMyKPIs: async (startDate: string, endDate: string): Promise<Stats> => {
    const response = await api.get(`/stats/my?startDate=${startDate}&endDate=${endDate}`);
    return response.data.data;
  },

  getMyDailyChart: async (startDate: string, endDate: string): Promise<ChartData[]> => {
    const response = await api.get(`/stats/my/daily?startDate=${startDate}&endDate=${endDate}`);
    return response.data.data;
  },

  getMyWeeklyChart: async (startDate: string, endDate: string): Promise<ChartData[]> => {
    const response = await api.get(`/stats/my/weekly?startDate=${startDate}&endDate=${endDate}`);
    return response.data.data;
  },

  getTeamKPIs: async (teamId: number, startDate: string, endDate: string): Promise<TeamKPIs> => {
    const response = await api.get(`/stats/team/${teamId}?startDate=${startDate}&endDate=${endDate}`);
    return response.data.data;
  },

  getUserKPIs: async (userId: number, startDate: string, endDate: string): Promise<Stats> => {
    const response = await api.get(`/stats/user/${userId}?startDate=${startDate}&endDate=${endDate}`);
    return response.data.data;
  },

  getGlobalKPIs: async (startDate: string, endDate: string): Promise<GlobalKPIs> => {
    const response = await api.get(`/stats/global?startDate=${startDate}&endDate=${endDate}`);
    return response.data.data;
  },
};

export default statsAPI;
