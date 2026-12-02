import api from './axios.config';

export interface Team {
  id: number;
  name: string;
  type: string;
  manager_id: number | null;
  created_at: string;
  updated_at: string;
}

export const teamsAPI = {
  getAllTeams: async (): Promise<Team[]> => {
    const response = await api.get('/teams');
    return response.data.data.teams;
  },

  getTeamById: async (teamId: number): Promise<Team> => {
    const response = await api.get(`/teams/${teamId}`);
    return response.data.data.team;
  },

  createTeam: async (teamData: {
    name: string;
    type: string;
    manager_id?: number | null;
  }): Promise<Team> => {
    const response = await api.post('/teams', teamData);
    return response.data.data.team;
  },

  updateTeam: async (teamId: number, teamData: Partial<Team>): Promise<Team> => {
    const response = await api.put(`/teams/${teamId}`, teamData);
    return response.data.data.team;
  },

  deleteTeam: async (teamId: number): Promise<void> => {
    await api.delete(`/teams/${teamId}`);
  },
};

export default teamsAPI;
