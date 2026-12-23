import { useContext } from 'react';
import { SystemContext } from '../context/systemContextInstance';

export function useSystemHealth() {
  const ctx = useContext(SystemContext);
  if (!ctx) {
    throw new Error('useSystemHealth must be used within a SystemProvider');
  }
  return ctx;
}
