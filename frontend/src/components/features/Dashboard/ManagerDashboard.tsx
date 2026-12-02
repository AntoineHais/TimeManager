import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import KPICard from '../Charts/KPICard';
import TeamMembersTable from './TeamMembersTable';
import { statsAPI, TeamKPIs } from '../../../api/stats.api';
import { getDateRange, formatHours } from '../../../utils/formatters';

const ManagerDashboard: React.FC = () => {
  const { user } = useAuth();
  const [teamKPIs, setTeamKPIs] = useState<TeamKPIs | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [period, setPeriod] = useState(30);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.team_id) {
      fetchTeamData();
    }
  }, [period, user]);

  const fetchTeamData = async () => {
    if (!user?.team_id) {
      setError('Vous n êtes assigné à aucune équipe');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError('');
    
    try {
      const { startDate, endDate } = getDateRange(period);
      const data = await statsAPI.getTeamKPIs(user.team_id, startDate, endDate);
      setTeamKPIs(data);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Erreur lors du chargement des données');
      console.error('Error fetching team data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '400px' 
      }}>
        Chargement des statistiques de l équipe...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        background: 'white',
        padding: '2rem',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <div style={{
          padding: '1rem',
          background: '#fee',
          border: '1px solid #fcc',
          borderRadius: '4px',
          color: '#c33'
        }}>
          {error}
        </div>
      </div>
    );
  }

  if (!teamKPIs) {
    return null;
  }

  return (
    <div>
      {/* Période selector */}
      <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        <span style={{ fontWeight: 'bold', marginRight: '0.5rem' }}>Période :</span>
        {[7, 30, 90].map((days) => (
          <button
            key={days}
            onClick={() => setPeriod(days)}
            style={{
              padding: '0.5rem 1rem',
              background: period === days ? '#667eea' : 'white',
              color: period === days ? 'white' : '#333',
              border: '1px solid #ddd',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: period === days ? 'bold' : 'normal',
            }}
          >
            {days} jours
          </button>
        ))}
      </div>

      {/* Team Header */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '1.5rem',
        borderRadius: '8px',
        marginBottom: '2rem'
      }}>
        <h2 style={{ margin: 0 }}>{teamKPIs.teamName}</h2>
        <p style={{ margin: '0.5rem 0 0 0', opacity: 0.9 }}>
          {teamKPIs.totalMembers} membre{teamKPIs.totalMembers > 1 ? 's' : ''}
        </p>
      </div>

      {/* KPIs */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        <KPICard
          title="Total heures équipe"
          value={`${teamKPIs.totalWorkHours.toFixed(2)}h`}
          subtitle={`${period} derniers jours`}
          color="#28a745"
        />
        <KPICard
          title="Moyenne par membre"
          value={`${teamKPIs.averageHoursPerMember.toFixed(2)}h`}
          subtitle="Par membre"
          color="#667eea"
        />
        <KPICard
          title="Total sessions"
          value={teamKPIs.totalSessions}
          subtitle="Toute l équipe"
          color="#ffc107"
        />
        <KPICard
          title="Membres actifs"
          value={teamKPIs.totalMembers}
          subtitle="Dans l équipe"
          color="#17a2b8"
        />
      </div>

      {/* Team Members Table */}
      <TeamMembersTable members={teamKPIs.memberStats} />
    </div>
  );
};

export default ManagerDashboard;
