import React, { useState, useEffect } from 'react';
import KPICard from '../Charts/KPICard';
import TopUsersTable from './TopUsersTable';
import RoleStatsCard from './RoleStatsCard';
import UserManagement from '../Admin/UserManagement';
import TeamManagement from '../Admin/TeamManagement';
import { statsAPI, GlobalKPIs } from '../../../api/stats.api';
import { getDateRange } from '../../../utils/formatters';

type TabType = 'overview' | 'users' | 'teams';

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [globalKPIs, setGlobalKPIs] = useState<GlobalKPIs | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [period, setPeriod] = useState(30);
  const [error, setError] = useState('');

  useEffect(() => {
    if (activeTab === 'overview') {
      fetchGlobalData();
    }
  }, [period, activeTab]);

  const fetchGlobalData = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const { startDate, endDate } = getDateRange(period);
      const data = await statsAPI.getGlobalKPIs(startDate, endDate);
      setGlobalKPIs(data);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Erreur lors du chargement des données');
      console.error('Error fetching global data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const tabs = [
    { id: 'overview' as TabType, label: "Vue d'ensemble", icon: '📊' },
    { id: 'users' as TabType, label: 'Utilisateurs', icon: '👥' },
    { id: 'teams' as TabType, label: 'Équipes', icon: '🏢' },
  ];

  return (
    <div>
      {/* Admin Header */}
      <div style={{
        background: 'linear-gradient(135deg, #dc3545 0%, #c82333 100%)',
        color: 'white',
        padding: '1.5rem',
        borderRadius: '8px',
        marginBottom: '2rem'
      }}>
        <h2 style={{ margin: 0 }}>Tableau de bord administrateur</h2>
        <p style={{ margin: '0.5rem 0 0 0', opacity: 0.9 }}>
          Vue d'ensemble de toute l'organisation
        </p>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        gap: '0.5rem',
        marginBottom: '2rem',
        borderBottom: '2px solid #ddd'
      }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '1rem 1.5rem',
              background: activeTab === tab.id ? 'white' : 'transparent',
              color: activeTab === tab.id ? '#dc3545' : '#666',
              border: 'none',
              borderBottom: activeTab === tab.id ? '3px solid #dc3545' : '3px solid transparent',
              cursor: 'pointer',
              fontWeight: activeTab === tab.id ? 'bold' : 'normal',
              fontSize: '1rem',
              transition: 'all 0.2s'
            }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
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

          {isLoading ? (
            <div style={{ 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center', 
              minHeight: '400px' 
            }}>
              Chargement des statistiques globales...
            </div>
          ) : error ? (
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
          ) : globalKPIs && (
            <>
              {/* Global KPIs */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '1rem',
                marginBottom: '2rem'
              }}>
                <KPICard
                  title="Total heures travaillées"
                  value={`${globalKPIs.totalWorkHours.toFixed(2)}h`}
                  subtitle={`${period} derniers jours`}
                  color="#28a745"
                />
                <KPICard
                  title="Moyenne par utilisateur"
                  value={`${globalKPIs.averageHoursPerUser.toFixed(2)}h`}
                  subtitle="Par utilisateur actif"
                  color="#667eea"
                />
                <KPICard
                  title="Total sessions"
                  value={globalKPIs.totalSessions}
                  subtitle="Toute l'organisation"
                  color="#ffc107"
                />
                <KPICard
                  title="Nombre d'équipes"
                  value={globalKPIs.totalTeams}
                  subtitle="Équipes actives"
                  color="#17a2b8"
                />
              </div>

              {/* Stats Grid */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
                gap: '2rem'
              }}>
                {/* Role Stats */}
                <RoleStatsCard
                  employees={globalKPIs.usersByRole.employees}
                  managers={globalKPIs.usersByRole.managers}
                  admins={globalKPIs.usersByRole.admins}
                />

                {/* Top Users */}
                <TopUsersTable users={globalKPIs.topUsers} />
              </div>
            </>
          )}
        </div>
      )}

      {activeTab === 'users' && <UserManagement />}
      {activeTab === 'teams' && <TeamManagement />}
    </div>
  );
};

export default AdminDashboard;


