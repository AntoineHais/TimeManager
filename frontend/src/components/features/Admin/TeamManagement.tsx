import React, { useState, useEffect } from 'react';
import { teamsAPI, Team } from '../../../api/teams.api';
import { usersAPI } from '../../../api/users.api';
import { User, UserRole } from '../../../types';

const TeamManagement: React.FC = () => {
  const [teams, setTeams] = useState<Team[]>([]);
  const [managers, setManagers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [teamsData, usersData] = await Promise.all([
        teamsAPI.getAllTeams(),
        usersAPI.getAllUsers(),
      ]);
      setTeams(teamsData);
      setManagers(usersData.filter(u => u.role === UserRole.MANAGER || u.role === UserRole.ADMIN));
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Erreur de chargement');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (teamId: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette équipe ?')) {
      return;
    }

    try {
      await teamsAPI.deleteTeam(teamId);
      await fetchData();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Erreur lors de la suppression');
    }
  };

  const getManagerName = (managerId: number | null) => {
    if (!managerId) return 'Aucun';
    const manager = managers.find(m => m.id === managerId);
    return manager ? `${manager.first_name} ${manager.last_name}` : 'Inconnu';
  };

  const getTeamTypeLabel = (type: string) => {
    switch (type) {
      case 'DAY': return 'Jour';
      case 'NIGHT': return 'Nuit';
      default: return type;
    }
  };

  if (isLoading) {
    return <div>Chargement des équipes...</div>;
  }

  return (
    <div>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '1.5rem'
      }}>
        <h2 style={{ margin: 0 }}>Gestion des équipes</h2>
        <button
          onClick={() => alert('Création équipe - à venir')}
          style={{
            padding: '0.75rem 1.5rem',
            background: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          + Nouvelle équipe
        </button>
      </div>

      {error && (
        <div style={{
          padding: '1rem',
          background: '#fee',
          border: '1px solid #fcc',
          borderRadius: '4px',
          color: '#c33',
          marginBottom: '1rem'
        }}>
          {error}
        </div>
      )}

      <div style={{
        background: 'white',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        overflowX: 'auto'
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #ddd', background: '#f9f9f9' }}>
              <th style={{ padding: '1rem', textAlign: 'left' }}>Nom</th>
              <th style={{ padding: '1rem', textAlign: 'center' }}>Type</th>
              <th style={{ padding: '1rem', textAlign: 'left' }}>Manager</th>
              <th style={{ padding: '1rem', textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {teams.map((team, index) => (
              <tr 
                key={team.id}
                style={{ 
                  borderBottom: '1px solid #eee',
                  background: index % 2 === 0 ? 'white' : '#fafafa'
                }}
              >
                <td style={{ padding: '1rem' }}>
                  <div style={{ fontWeight: 'bold' }}>
                    {team.name}
                  </div>
                </td>
                <td style={{ padding: '1rem', textAlign: 'center' }}>
                  <span style={{
                    padding: '0.25rem 0.75rem',
                    background: team.type === 'DAY' ? '#ffc107' : '#6c757d',
                    color: 'white',
                    borderRadius: '12px',
                    fontSize: '0.875rem',
                    fontWeight: 'bold'
                  }}>
                    {getTeamTypeLabel(team.type)}
                  </span>
                </td>
                <td style={{ padding: '1rem', color: '#666' }}>
                  {getManagerName(team.manager_id)}
                </td>
                <td style={{ padding: '1rem', textAlign: 'center' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                    <button
                      onClick={() => handleDelete(team.id)}
                      style={{
                        padding: '0.5rem 1rem',
                        background: '#dc3545',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.875rem'
                      }}
                    >
                      Supprimer
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TeamManagement;
