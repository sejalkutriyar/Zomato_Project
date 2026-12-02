import { useState } from 'react';
import { Coffee, PackageCheck, RefreshCw } from 'lucide-react';
import AppHeader from '../components/AppHeader';
import ErrorBanner from '../components/ErrorBanner';
import EmptyState from '../components/EmptyState';
import PartnerOrderCard from '../components/PartnerOrderCard';
import { CardSkeleton } from '../components/Skeleton';
import { useOrders } from '../hooks/useOrders';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import api, { getErrorMessage } from '../api/client';
import {
  STATUS_META,
  formatRelative,
  initials,
  isToday,
  nextStatusFor,
} from '../utils/format';

export default function PartnerDashboard() {
  const { user } = useAuth();
  const toast = useToast();

  const active = useOrders({ scope: 'partner' });
  const history = useOrders({ scope: 'partner', variant: 'history', intervalMs: 30000 });

  const [advancingId, setAdvancingId] = useState(null);
  const liveOrders = active.orders;
  const onDelivery = liveOrders.length > 0;
  const deliveredToday = history.orders.filter((order) => isToday(order.deliveredAt)).length;

  const handleAdvance = async (order) => {
    const nextStatus = nextStatusFor(order.status);
    if (!nextStatus) return;

    setAdvancingId(order.orderId);
    try {
      const { data } = await api.put(`/orders/${order.orderId}/status`, { nextStatus });
      toast.success(`Order ${order.orderId}: ${STATUS_META[data.status].label.toLowerCase()}`);
      await Promise.all([active.refresh({ silent: true }), history.refresh({ silent: true })]);
    } catch (requestError) {
      toast.error(getErrorMessage(requestError));
    } finally {
      setAdvancingId(null);
    }
  };

  return (
    <>
      <AppHeader syncedAt={active.syncedAt} refreshing={active.refreshing} onRefresh={active.refresh} />

      <main className="page partner-page">
        <section className="card rider-hero" aria-label="Rider status">
          <span className="hero-avatar" aria-hidden="true">
            {initials(user.name)}
          </span>
          <div className="hero-text">
            <p className="eyebrow">{onDelivery ? 'On delivery' : 'On shift'}</p>
            <h1>Hey, {user.name}</h1>
            <p>
              {onDelivery
                ? `You have ${liveOrders.length} live ${liveOrders.length === 1 ? 'delivery' : 'deliveries'}.`
                : 'No active deliveries. New assignments land here automatically.'}
            </p>
          </div>
          <span className={`availability ${onDelivery ? 'busy' : 'free'}`}>
            <span className="dot" aria-hidden="true" />
            {onDelivery ? 'On delivery' : 'Available'}
          </span>
        </section>

        <div className="partner-layout">
          <section className="partner-main" aria-label="Active deliveries">
            {active.error && <ErrorBanner message={active.error} onRetry={active.refresh} />}

            {active.loading ? (
              <CardSkeleton />
            ) : liveOrders.length === 0 ? (
              <EmptyState
                icon={Coffee}
                title="You're all caught up"
                description="No active deliveries right now. Keep this page open — new assignments arrive here automatically."
                action={
                  <button type="button" className="btn btn-outline" onClick={() => active.refresh()}>
                    <RefreshCw size={16} aria-hidden="true" />
                    Check again
                  </button>
                }
              />
            ) : (
              liveOrders.map((order) => (
                <PartnerOrderCard
                  key={order.orderId}
                  order={order}
                  busy={advancingId === order.orderId}
                  onAdvance={handleAdvance}
                />
              ))
            )}
          </section>

          <aside className="card history-card" aria-labelledby="history-title">
            <header className="card-head compact">
              <div className="card-title">
                <span className="icon-tile" aria-hidden="true">
                  <PackageCheck size={18} />
                </span>
                <div>
                  <h2 id="history-title">Recent deliveries</h2>
                  <p>
                    {deliveredToday} completed today
                  </p>
                </div>
              </div>
            </header>

            {history.loading ? (
              <div className="history-skeleton" aria-hidden="true">
                {[0, 1, 2].map((index) => (
                  <span className="skeleton skeleton-line w-80" key={index} />
                ))}
              </div>
            ) : history.orders.length === 0 ? (
              <p className="muted history-empty">Delivered orders will appear here.</p>
            ) : (
              <ul className="history-list">
                {history.orders.map((order) => (
                  <li key={order.orderId}>
                    <span className="history-dot" aria-hidden="true" />
                    <div className="history-body">
                      <span className="history-id">{order.orderId}</span>
                      <span className="history-items">{order.items}</span>
                    </div>
                    <span className="history-time">
                      {formatRelative(order.deliveredAt) || 'Completed'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>

        <p className="sync-foot">
          <span className="live-dot" aria-hidden="true" />
          Live · auto-refresh every 5 seconds
          {active.syncedAt ? ` · updated ${formatRelative(active.syncedAt)}` : ''}
        </p>
      </main>
    </>
  );
}
