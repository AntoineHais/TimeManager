import { useState, useEffect } from 'react';
import { badgeAPI } from '../api/badge.api';
import { WorkSession } from '../types';

export const useBadge = () => {
  const [currentSession, setCurrentSession] = useState<WorkSession | null>(null);
  const [hasOpenSession, setHasOpenSession] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCurrentSession = async () => {
    try {
      const data = await badgeAPI.getCurrentSession();
      setHasOpenSession(data.hasOpenSession);
      setCurrentSession(data.session);
    } catch (error) {
      console.error('Error fetching current session:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const badgeIn = async () => {
    const result = await badgeAPI.badgeIn();
    setCurrentSession(result.session);
    setHasOpenSession(true);
    return result;
  };

  const badgeOut = async () => {
    const result = await badgeAPI.badgeOut();
    setCurrentSession(null);
    setHasOpenSession(false);
    return result;
  };

  useEffect(() => {
    fetchCurrentSession();
  }, []);

  return {
    currentSession,
    hasOpenSession,
    isLoading,
    badgeIn,
    badgeOut,
    refreshSession: fetchCurrentSession,
  };
};

export default useBadge;
