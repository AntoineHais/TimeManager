import React from 'react';

interface TopUser {
  userId: number;
  name: string;
  hours: number;
}

interface TopUsersTableProps {
  users: TopUser[];
  title?: string;
}

const TopUsersTable: React.FC<TopUsersTableProps> = ({ users, title = 'Top 10 utilisateurs' }) => {
  return (
    <div style={{
      background: 'white',
      padding: '1.5rem',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }}>
      <h3 style={{ marginTop: 0, marginBottom: '1rem' }}>{title}</h3>
      
      {users.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#999' }}>
          Aucune donnée disponible
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #ddd' }}>
                <th style={{ padding: '0.75rem', textAlign: 'left', color: '#333', width: '50px' }}>
                  #
                </th>
                <th style={{ padding: '0.75rem', textAlign: 'left', color: '#333' }}>
                  Nom
                </th>
                <th style={{ padding: '0.75rem', textAlign: 'right', color: '#333' }}>
                  Heures
                </th>
              </tr>
            </thead>
            <tbody>
              {users.map((user, index) => (
                <tr 
                  key={user.userId}
                  style={{ 
                    borderBottom: '1px solid #eee',
                    background: index % 2 === 0 ? '#fafafa' : 'white'
                  }}
                >
                  <td style={{ 
                    padding: '0.75rem', 
                    fontWeight: 'bold',
                    color: index < 3 ? '#ffc107' : '#999'
                  }}>
                    {index + 1}
                  </td>
                  <td style={{ padding: '0.75rem', color: '#333' }}>
                    {user.name}
                  </td>
                  <td style={{ 
                    padding: '0.75rem', 
                    textAlign: 'right', 
                    fontWeight: 'bold',
                    color: '#667eea' 
                  }}>
                    {user.hours.toFixed(2)}h
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TopUsersTable;
