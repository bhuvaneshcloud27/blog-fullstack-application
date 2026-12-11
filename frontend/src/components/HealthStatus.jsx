import { useCallback, useEffect, useState } from 'react';
import { blogApi } from '../api/blogApi.js';

export default function HealthStatus() {
  const [state, setState] = useState('checking');
  const [checkedAt, setCheckedAt] = useState(null);

  const checkHealth = useCallback(async () => {
    setState('checking');
    try {
      const result = await blogApi.health();
      setState(result?.status === 'UP' ? 'up' : 'down');
    } catch {
      setState('down');
    } finally {
      setCheckedAt(new Date());
    }
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  const label = state === 'up' ? 'API online' : state === 'checking' ? 'Checking API' : 'API offline';
  const dotClass = state === 'up' ? 'health-dot--up' : state === 'checking' ? 'health-dot--checking' : 'health-dot--down';

  return (
    <div className="health-wrap" title={checkedAt ? `Last checked ${checkedAt.toLocaleTimeString()}` : 'Checking backend health'}>
      <span className={`health-dot ${dotClass}`} />
      <span className="health-label">{label}</span>
      <button className="btn btn-link btn-sm health-refresh" type="button" onClick={checkHealth} aria-label="Check API health">
        Refresh
      </button>
    </div>
  );
}
