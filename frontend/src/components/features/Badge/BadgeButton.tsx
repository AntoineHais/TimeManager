import React, { useState } from 'react';
import { useBadge } from '../../../hooks/useBadge';

const BadgeButton: React.FC = () => {
  const { hasOpenSession, isLoading, badgeIn, badgeOut, currentSession } = useBadge();
  const [isBadging, setIsBadging] = useState(false);
  const [error, setError] = useState('');

  const handleBadge = async () => {
    setError('');
    setIsBadging(true);

    try {
      if (hasOpenSession) {
        await badgeOut();
      } else {
        await badgeIn();
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Erreur lors du badge');
    } finally {
      setIsBadging(false);
    }
  };

  if (isLoading) {
    return <div>Chargement...</div>;
  }

  return (
    <div style={{
      background: 'white',
      padding: '2rem',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      textAlign: 'center'
    }}>
      <h2 style={{ marginTop: 0 }}>Badge</h2>

      {currentSession && hasOpenSession && (
        <div style={{
          padding: '1rem',
          background: '#d4edda',
          border: '1px solid #c3e6cb',
          borderRadius: '4px',
          marginBottom: '1rem'
        }}>
          <p style={{ margin: 0, fontWeight: 'bold', color: '#155724' }}>
            Session en cours
          </p>
          <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem', color: '#155724' }}>
            Débuté à : {new Date(currentSession.start_time).toLocaleString('fr-FR')}
          </p>
        </div>
      )}

      {error && (
        <div style={{
          padding: '0.75rem',
          marginBottom: '1rem',
          background: '#fee',
          border: '1px solid #fcc',
          borderRadius: '4px',
          color: '#c33'
        }}>
          {error}
        </div>
      )}

      <button
        onClick={handleBadge}
        disabled={isBadging}
        style={{
          width: '100%',
          maxWidth: '300px',
          padding: '1.5rem',
          fontSize: '1.5rem',
          fontWeight: 'bold',
          color: 'white',
          background: hasOpenSession ? '#dc3545' : '#28a745',
          border: 'none',
          borderRadius: '8px',
          cursor: isBadging ? 'not-allowed' : 'pointer',
          opacity: isBadging ? 0.6 : 1
        }}
      >
        {isBadging ? 'Traitement...' : hasOpenSession ? 'Badge OUT' : 'Badge IN'}
      </button>

      {!hasOpenSession && (
        <p style={{ marginTop: '1rem', color: '#666', fontSize: '0.875rem' }}>
          Cliquez pour commencer votre journée
        </p>
      )}
    </div>
  );
};

export default BadgeButton;
