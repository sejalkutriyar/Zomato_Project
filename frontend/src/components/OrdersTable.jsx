import { Bike } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatClock } from '../utils/format';

function AssignControl({ order, partners, onAssign, assigning }) {
  if (order.status === 'DELIVERED') {
    return <span className="muted">Completed</span>;
  }

  if (order.assignedPartner !== null) {
    return <span className="muted">In progress</span>;
  }

  if (order.status !== 'PREP') {
    return <span className="muted">—</span>;
  }

  const available = partners.filter((partner) => partner.available);

  return (
    <select
      className="select-compact"
      value=""
      onChange={(event) => {
        const value = event.target.value;
        if (value) onAssign(order.orderId, Number(value));
      }}
      disabled={assigning || available.length === 0}
      aria-label={`Assign a rider to order ${order.orderId}`}
    >
      <option value="" disabled>
        {available.length === 0 ? 'All riders busy' : 'Assign rider'}
      </option>
      {available.map((partner) => (
        <option key={partner.partnerId} value={partner.partnerId}>
          {partner.name}
        </option>
      ))}
    </select>
  );
}

export default function OrdersTable({ orders, partners = [], onAssign, assigningId }) {
  return (
    <div className="table-card">
      <table className="orders-table">
        <caption className="sr-only">Orders with live status and rider assignment</caption>
        <thead>
          <tr>
            <th scope="col">Order</th>
            <th scope="col">Items</th>
            <th scope="col">Status</th>
            <th scope="col">Rider</th>
            <th scope="col">Ready in</th>
            <th scope="col">Assign</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => {
            const riderName =
              order.assignedPartnerName ||
              (order.assignedPartner ? `Rider ${order.assignedPartner}` : null);

            return (
              <tr key={order.orderId} className={order.isActive ? 'is-live' : ''}>
                <td className="cell-order" data-label="Order">
                  <span className="order-id">{order.orderId}</span>
                  <span className="order-time">{formatClock(order.createdAt)}</span>
                </td>
                <td className="cell-items" data-label="Items">
                  {order.items}
                </td>
                <td className="cell-status" data-label="Status">
                  <StatusBadge status={order.status} />
                </td>
                <td className="cell-rider" data-label="Rider">
                  {riderName ? (
                    <span className="rider-tag">
                      <Bike size={14} aria-hidden="true" />
                      {riderName}
                    </span>
                  ) : (
                    <span className="muted">Unassigned</span>
                  )}
                </td>
                <td className="cell-eta" data-label="Ready in">
                  {order.status === 'DELIVERED'
                    ? formatClock(order.deliveredAt)
                    : order.dispatchTime
                      ? `~${order.dispatchTime} min`
                      : '—'}
                </td>
                <td className="cell-action" data-label="Assign">
                  <AssignControl
                    order={order}
                    partners={partners}
                    onAssign={onAssign}
                    assigning={assigningId === order.orderId}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
