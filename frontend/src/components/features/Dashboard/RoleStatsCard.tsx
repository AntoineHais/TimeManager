import React from 'react';

interface RoleStatsCardProps {
  employees: number;
  managers: number;
  admins: number;
}

const RoleStatsCard: React.FC<RoleStatsCardProps> = ({ employees, managers, admins }) => {
  const total = employees + managers + admins;

  const roles = [
    { name: 'Employés', count: employees, color: '#28a745', percentage: (employees / total * 100).toFixed(1) },
    { name: 'Managers', count: managers, color: '#667eea', percentage: (managers / total * 100).toFixed(1) },
    { name: 'Admins', count: admins, color: '#dc3545', percentage: (admins / total * 100).toFixed(1) },
  ];

  return (
    <div style={{
      background: 'white',
      padding: '1.5rem',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }}>
      <h3 style={{ marginTop: 0, marginBottom: '1rem' }}>Répartition par rôle</h3>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {roles.map((role) => (
          <div key={role.name}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between',
              marginBottom: '0.5rem',
              fontSize: '0.875rem'
            }}>
              <span style={{ fontWeight: 'bold', color: '#333' }}>
                {role.name}
              </span>
              <span style={{ color: '#666' }}>
                {role.count} ({role.percentage}%)
              </span>
            </div>
            <div style={{
              height: '8px',
              background: '#f0f0f0',
              borderRadius: '4px',
              overflow: 'hidden'
            }}>
              <div style={{
                height: '100%',
                width: `${role.percentage}%`,
                background: role.color,
                transition: 'width 0.3s ease'
              }} />
            </div>
          </div>
        ))}
      </div>

      <div style={{
        marginTop: '1rem',
        padding: '0.75rem',
        background: '#f9f9f9',
        borderRadius: '4px',
        textAlign: 'center'
      }}>
        <div style={{ fontSize: '0.875rem', color: '#666' }}>
          Total utilisateurs
        </div>
        <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#333' }}>
          {total}
        </div>
      </div>
    </div>
  );
};

export default RoleStatsCard;
