import { useCallback, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/client';

export function usePartners({ intervalMs = 10000 } = {}) {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/partners');
      setPartners(Array.isArray(data?.partners) ? data.partners : []);
      setError('');
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    if (!intervalMs) return undefined;
    const interval = window.setInterval(load, intervalMs);
    return () => window.clearInterval(interval);
  }, [load, intervalMs]);

  return { partners, loading, error, refresh: load };
}
