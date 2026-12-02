import React from 'react';

interface TeamMember {
  userId: number;
  name: string;
  hours: number;
  sessions: number;
}

interface TeamMembersTableProps {
  members: TeamMember[];
}

const TeamMembersTable: React.FC<TeamMembersTableProps> = ({ members }) => {
  return (
    <div style={{
      background: 'white',
      padding: '1.5rem',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }}>
      <h3 style={{ marginTop: 0, marginBottom: '1rem' }}>Membres de l équipe</h3>
      
      {members.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#999' }}>
          Aucun membre dans cette équipe
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #ddd' }}>
                <th style={{ padding: '0.75rem', textAlign: 'left', color: '#333' }}>
                  Nom
                </th>
                <th style={{ padding: '0.75rem', textAlign: 'right', color: '#333' }}>
                  Heures
                </th>
                <th style={{ padding: '0.75rem', textAlign: 'right', color: '#333' }}>
                  Sessions
                </th>
              </tr>
            </thead>
            <tbody>
              {members.map((member, index) => (
                <tr 
                  key={member.userId}
                  style={{ 
                    borderBottom: '1px solid #eee',
                    background: index % 2 === 0 ? '#fafafa' : 'white'
                  }}
                >
                  <td style={{ padding: '0.75rem', color: '#333' }}>
                    {member.name}
                  </td>
                  <td style={{ 
                    padding: '0.75rem', 
                    textAlign: 'right', 
                    fontWeight: 'bold',
                    color: '#667eea' 
                  }}>
                    {member.hours.toFixed(2)}h
                  </td>
                  <td style={{ 
                    padding: '0.75rem', 
                    textAlign: 'right',
                    color: '#666' 
                  }}>
                    {member.sessions}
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

export default TeamMembersTable;
