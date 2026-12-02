export const STATUS_ORDER = ['PREP', 'PICKED', 'ON_ROUTE', 'DELIVERED'];

export const STATUS_META = {
  PREP: { label: 'Preparing', tone: 'prep' },
  PICKED: { label: 'Picked up', tone: 'picked' },
  ON_ROUTE: { label: 'On the way', tone: 'route' },
  DELIVERED: { label: 'Delivered', tone: 'delivered' },
};

export const NEXT_ACTION = {
  PREP: 'Mark picked up',
  PICKED: 'Start delivery',
  ON_ROUTE: 'Mark delivered',
};

export function formatClock(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatRelative(value) {
  if (!value) return '';
  const date = new Date(value);
  const seconds = Math.round((Date.now() - date.getTime()) / 1000);
  if (seconds < 10) return 'just now';
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return formatClock(date);
}

export function isToday(value) {
  if (!value) return false;
  const date = new Date(value);
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

export function initials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export function firstName(name = '') {
  return name.split(/\s+/)[0] || name;
}

export function getDashboardPath(user) {
  return user?.role === 'partner' ? '/partner' : '/manager';
}

export function nextStatusFor(status) {
  const index = STATUS_ORDER.indexOf(status);
  if (index === -1 || index === STATUS_ORDER.length - 1) return null;
  return STATUS_ORDER[index + 1];
}

