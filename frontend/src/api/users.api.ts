import api from './axios.config';
import { User } from '../types';

export const usersAPI = {
  getAllUsers: async (): Promise<User[]> => {
    const response = await api.get('/users');
    return response.data.data.users;
  },

  getUsersByTeam: async (teamId: number): Promise<User[]> => {
    const response = await api.get(`/users/team/${teamId}`);
    return response.data.data.users;
  },

  getUserById: async (userId: number): Promise<User> => {
    const response = await api.get(`/users/${userId}`);
    return response.data.data.user;
  },

  createUser: async (userData: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    role: string;
    team_id?: number | null;
  }): Promise<User> => {
    const response = await api.post('/users', userData);
    return response.data.data.user;
  },

  updateUser: async (userId: number, userData: Partial<User>): Promise<User> => {
    const response = await api.put(`/users/${userId}`, userData);
    return response.data.data.user;
  },

  deleteUser: async (userId: number): Promise<void> => {
    await api.delete(`/users/${userId}`);
  },

  toggleUserStatus: async (userId: number): Promise<User> => {
    const response = await api.patch(`/users/${userId}/toggle-status`);
    return response.data.data.user;
  },
};

export default usersAPI;
