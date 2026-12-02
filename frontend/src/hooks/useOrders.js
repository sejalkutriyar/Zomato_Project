import { useCallback, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/client';

export function useOrders({ scope, variant = 'active', intervalMs = 5000 }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [syncedAt, setSyncedAt] = useState(null);

  const load = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setRefreshing(true);
      try {
        const path = scope === 'partner' ? '/partner/orders' : '/orders';
        const params =
          scope === 'partner' && variant === 'history' ? { scope: 'history' } : undefined;
        const { data } = await api.get(path, { params });
        setOrders(Array.isArray(data?.orders) ? data.orders : []);
        setError('');
        setSyncedAt(new Date());
      } catch (requestError) {
        setError(getErrorMessage(requestError));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [scope, variant]
  );

  useEffect(() => {
    load({ silent: true });

    if (!intervalMs) return undefined;

    const interval = window.setInterval(() => load({ silent: true }), intervalMs);
    const handleFocus = () => load({ silent: true });
    window.addEventListener('focus', handleFocus);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
    };
  }, [load, intervalMs]);

  return { orders, loading, refreshing, error, syncedAt, refresh: load };
}
