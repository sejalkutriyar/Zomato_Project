import { ArrowRight, Clock3, Loader2, Navigation, Package } from 'lucide-react';
import StatusBadge from './StatusBadge';
import StatusStepper from './StatusStepper';
import { NEXT_ACTION, formatClock } from '../utils/format';

const HELPER_TEXT = {
  PREP: 'Only pick up once the kitchen hands the order over.',
  PICKED: 'Confirm pickup when the order is with you.',
  ON_ROUTE: 'Tap delivered once the customer receives the order.',
};

export default function PartnerOrderCard({ order, onAdvance, busy }) {
  return (
    <article className="card partner-order">
      <header className="partner-order-head">
        <div>
          <p className="eyebrow">Active delivery</p>
          <h2>{order.orderId}</h2>
        </div>
        <StatusBadge status={order.status} />
      </header>

      <p className="partner-items">{order.items}</p>

      <StatusStepper status={order.status} />

      <dl className="order-meta">
        <div>
          <dt>
            <Clock3 size={14} aria-hidden="true" /> Prep
          </dt>
          <dd>{order.prepTime} min</dd>
        </div>
        <div>
          <dt>
            <Navigation size={14} aria-hidden="true" /> Ready in
          </dt>
          <dd>{order.dispatchTime ? `${order.dispatchTime} min` : '—'}</dd>
        </div>
        <div>
          <dt>
            <Package size={14} aria-hidden="true" /> Assigned
          </dt>
          <dd>{formatClock(order.assignedAt)}</dd>
        </div>
      </dl>

      <button
        type="button"
        className="btn btn-primary btn-lg btn-block advance-btn"
        onClick={() => onAdvance(order)}
        disabled={busy}
      >
        {busy ? (
          <>
            <Loader2 size={18} className="spin" aria-hidden="true" />
            Updating…
          </>
        ) : (
          <>
            {NEXT_ACTION[order.status]}
            <ArrowRight size={18} aria-hidden="true" />
          </>
        )}
      </button>

      <p className="helper-text">{HELPER_TEXT[order.status]}</p>
    </article>
  );
}
