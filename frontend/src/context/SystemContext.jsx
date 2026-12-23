import { useCallback, useEffect, useState } from 'react';
import { fetchHealthStatus } from '../services/healthService';
import { SystemContext } from './systemContextInstance';

export function SystemProvider({ children }) {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshHealth = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = await fetchHealthStatus();
      setHealth(payload);
    } catch (err) {
      setError(err);
      setHealth(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshHealth();
  }, [refreshHealth]);

  return (
    <SystemContext.Provider value={{ health, loading, error, refreshHealth }}>
      {children}
    </SystemContext.Provider>
  );
}
