import React, { useState, useEffect } from 'react';
import BadgeButton from '../Badge/BadgeButton';
import KPICard from '../Charts/KPICard';
import HoursChart from '../Charts/HoursChart';
import { statsAPI } from '../../../api/stats.api';
import { Stats, ChartData } from '../../../types';
import { getDateRange, formatHours } from '../../../utils/formatters';

const EmployeeDashboard: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [dailyChart, setDailyChart] = useState<ChartData[]>([]);
  const [weeklyChart, setWeeklyChart] = useState<ChartData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [period, setPeriod] = useState(30);

  useEffect(() => {
    fetchData();
  }, [period]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const { startDate, endDate } = getDateRange(period);

      const [statsData, dailyData, weeklyData] = await Promise.all([
        statsAPI.getMyKPIs(startDate, endDate),
        statsAPI.getMyDailyChart(startDate, endDate),
        statsAPI.getMyWeeklyChart(startDate, endDate),
      ]);

      setStats(statsData);
      setDailyChart(dailyData);
      setWeeklyChart(weeklyData);
    } catch (error) {
      console.error('Error fetching stats:', error);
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
        Chargement des statistiques...
      </div>
    );
  }

  return (
    <div>
      {/* Période selector */}
      <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '0.5rem' }}>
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

      {/* Badge Button */}
      <div style={{ marginBottom: '2rem' }}>
        <BadgeButton />
      </div>

      {/* KPIs */}
      {stats && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '1rem',
          marginBottom: '2rem'
        }}>
          <KPICard
            title="Total heures travaillées"
            value={`${stats.totalWorkHours.toFixed(2)}h`}
            subtitle={formatHours(stats.totalWorkMinutes)}
            color="#28a745"
          />
          <KPICard
            title="Nombre de sessions"
            value={stats.totalSessions}
            subtitle={`${period} derniers jours`}
            color="#667eea"
          />
          <KPICard
            title="Moyenne par session"
            value={formatHours(stats.averageSessionMinutes)}
            color="#ffc107"
          />
          <KPICard
            title="Sessions ouvertes"
            value={stats.openSessions}
            subtitle={stats.openSessions > 0 ? 'Attention!' : 'Aucune'}
            color={stats.openSessions > 0 ? '#dc3545' : '#6c757d'}
          />
        </div>
      )}

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
        <HoursChart
          data={dailyChart}
          title={`Heures par jour (${period} derniers jours)`}
          dataKey="date"
        />
        
        {period >= 30 && (
          <HoursChart
            data={weeklyChart}
            title="Heures par semaine"
            dataKey="week"
          />
        )}
      </div>
    </div>
  );
};

export default EmployeeDashboard;
