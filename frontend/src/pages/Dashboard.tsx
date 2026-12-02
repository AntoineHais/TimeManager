import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { UserRole } from '../types';
import EmployeeDashboard from '../components/features/Dashboard/EmployeeDashboard';
import ManagerDashboard from '../components/features/Dashboard/ManagerDashboard';
import AdminDashboard from '../components/features/Dashboard/AdminDashboard';

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (!user) return null;

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5' }}>
      {/* Header */}
      <header style={{
        background: 'white',
        padding: '1rem 2rem',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem', color: '#333' }}>
          TimeManager
        </h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: 'bold', color: '#333' }}>
              {user.first_name} {user.last_name}
            </div>
            <div style={{ fontSize: '0.875rem', color: '#666' }}>
              {user.role}
            </div>
          </div>
          <button
            onClick={handleLogout}
            style={{
              padding: '0.5rem 1rem',
              background: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            Déconnexion
          </button>
        </div>
      </header>

      {/* Content */}
      <main style={{ padding: '2rem' }}>
        {user.role === UserRole.EMPLOYEE && <EmployeeDashboard />}
        {user.role === UserRole.MANAGER && <ManagerDashboard />}
        {user.role === UserRole.ADMIN && <AdminDashboard />}
      </main>
    </div>
  );
};

export default Dashboard;
