import { useMemo, useState } from 'react';
import {
  Bike,
  CheckCircle2,
  ChefHat,
  Package,
  Search,
  UtensilsCrossed,
} from 'lucide-react';
import AppHeader from '../components/AppHeader';
import ErrorBanner from '../components/ErrorBanner';
import EmptyState from '../components/EmptyState';
import OrderForm from '../components/OrderForm';
import OrdersTable from '../components/OrdersTable';
import PartnerRail from '../components/PartnerRail';
import StatCard from '../components/StatCard';
import { TableSkeleton } from '../components/Skeleton';
import { useOrders } from '../hooks/useOrders';
import { usePartners } from '../hooks/usePartners';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import api, { getErrorMessage } from '../api/client';
import { STATUS_META, STATUS_ORDER, isToday } from '../utils/format';

const FILTERS = [
  { key: 'ACTIVE', label: 'Active' },
  ...STATUS_ORDER.map((status) => ({ key: status, label: STATUS_META[status].label })),
  { key: 'ALL', label: 'All' },
];

export default function ManagerDashboard() {
  const { user } = useAuth();
  const toast = useToast();

  const { orders, loading, refreshing, error, syncedAt, refresh } = useOrders({
    scope: 'manager',
  });
  const {
    partners,
    loading: partnersLoading,
    refresh: refreshPartners,
  } = usePartners();

  const [filter, setFilter] = useState('ACTIVE');
  const [search, setSearch] = useState('');
  const [assigningId, setAssigningId] = useState(null);

  const counts = useMemo(() => {
    const next = {
      ALL: orders.length,
      ACTIVE: orders.filter((order) => order.status !== 'DELIVERED').length,
    };
    STATUS_ORDER.forEach((status) => {
      next[status] = 0;
    });
    orders.forEach((order) => {
      next[order.status] = (next[order.status] || 0) + 1;
    });
    return next;
  }, [orders]);

  const visibleOrders = useMemo(() => {
    const term = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (filter === 'ACTIVE' && order.status === 'DELIVERED') return false;
      if (filter !== 'ALL' && filter !== 'ACTIVE' && order.status !== filter) return false;
      if (!term) return true;
      return [
        order.orderId,
        order.items,
        order.assignedPartnerName,
        order.assignedPartner ? `Rider ${order.assignedPartner}` : null,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(term));    });
  }, [orders, filter, search]);

  const freeRiders = partners.filter((partner) => partner.available).length;
  const deliveredToday = orders.filter(
    (order) => order.status === 'DELIVERED' && isToday(order.deliveredAt)
  ).length;

  const handleCreated = (order) => {
    toast.success(`Order ${order.orderId} added to the queue`);
    refresh({ silent: true });
    refreshPartners();
  };

  const handleAssign = async (orderId, partnerId) => {
    setAssigningId(orderId);
    try {
      const { data } = await api.put(`/orders/${orderId}/assign`, { partnerId });
      toast.success(`${data.assignedPartnerName} is now delivering ${orderId}`);
      await Promise.all([refresh({ silent: true }), refreshPartners()]);
    } catch (requestError) {
      toast.error(getErrorMessage(requestError));
    } finally {
      setAssigningId(null);
    }
  };

  const resetFilters = () => {
    setFilter('ALL');
    setSearch('');
  };
  return (
    <>
      <AppHeader syncedAt={syncedAt} refreshing={refreshing} onRefresh={refresh} />

      <main className="page">
        <div className="page-head">
          <div>
            <p className="eyebrow">Live operations</p>
            <h1>Kitchen console</h1>
            <p className="page-sub">
              Welcome back, {user.name}. Track every order from prep to doorstep.
            </p>
          </div>
        </div>

        <section className="stat-grid" aria-label="Order overview">
          <StatCard
            icon={Package}
            label="Live orders"
            value={orders.filter((order) => order.isActive).length}
            hint="With a rider right now"
            tone="brand"
          />
          <StatCard
            icon={ChefHat}
            label="Preparing"
            value={counts.PREP}
            hint="Waiting in the kitchen"
            tone="amber"
          />
          <StatCard
            icon={Bike}
            label="On the way"
            value={counts.ON_ROUTE}
            hint={`${freeRiders} of ${partners.length} riders free`}
            tone="purple"
          />
          <StatCard
            icon={CheckCircle2}
            label="Delivered today"
            value={deliveredToday}
            hint="Since midnight"
            tone="green"
          />
        </section>

        <div className="console-grid">
          <OrderForm onCreated={handleCreated} />

          <section className="card rider-rail" aria-labelledby="riders-title">
            <header className="card-head compact">
              <div className="card-title">
                <span className="icon-tile" aria-hidden="true">
                  <Bike size={18} />
                </span>
                <div>
                  <h2 id="riders-title">Riders</h2>
                  <p>
                    {freeRiders} of {partners.length} available
                  </p>
                </div>
              </div>
            </header>
            <PartnerRail partners={partners} loading={partnersLoading} />
          </section>
        </div>

        <section className="card orders-panel" aria-labelledby="orders-title">
          <header className="panel-head">
            <div>
              <h2 id="orders-title">
                Orders <span className="count-pill">{visibleOrders.length}</span>
              </h2>
              <p>Auto-refreshes every 5 seconds · newest first</p>
            </div>
            <div className="search-box">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search order, item or rider"
                aria-label="Search orders"
              />
            </div>
          </header>

          <div className="filter-row" role="group" aria-label="Filter orders by status">
            {FILTERS.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`chip ${filter === item.key ? 'is-active' : ''}`}
                onClick={() => setFilter(item.key)}
                aria-pressed={filter === item.key}
              >
                {item.label}
                <span className="chip-count">{counts[item.key] ?? 0}</span>
              </button>
            ))}
          </div>

          {error && <ErrorBanner message={error} onRetry={refresh} />}

          {loading ? (
            <TableSkeleton />
          ) : visibleOrders.length === 0 ? (
            <EmptyState
              icon={UtensilsCrossed}
              title={
                orders.length === 0
                  ? 'No orders yet'
                  : filter === 'ACTIVE'
                    ? 'No live orders'
                    : 'No orders match this view'
              }
              description={
                orders.length === 0
                  ? 'Add your first order above and assign a rider to get it moving.'
                  : filter === 'ACTIVE'
                    ? 'You are all caught up. Create a new order above or review completed deliveries.'
                    : 'Try a different status filter or clear the search.'
              }
              action={
                orders.length === 0 ? null : filter === 'ACTIVE' ? (
                  <button type="button" className="btn btn-ghost" onClick={() => setFilter('ALL')}>
                    View all orders
                  </button>
                ) : (
                  <button type="button" className="btn btn-ghost" onClick={resetFilters}>
                    Clear filters
                  </button>
                )
              }
            />
          ) : (
            <OrdersTable
              orders={visibleOrders}
              partners={partners}
              onAssign={handleAssign}
              assigningId={assigningId}
            />
          )}
        </section>
      </main>
    </>
  );
}
