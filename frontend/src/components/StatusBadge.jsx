import { STATUS_META } from '../utils/format';

export default function StatusBadge({ status }) {
  const meta = STATUS_META[status] || { label: status, tone: 'prep' };
  return (
    <span className={`status-badge tone-${meta.tone}`}>
      <span className="status-dot" aria-hidden="true" />
      {meta.label}
    </span>
  );
}
