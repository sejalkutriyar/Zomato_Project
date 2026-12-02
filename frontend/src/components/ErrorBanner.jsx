import { AlertTriangle } from 'lucide-react';

export default function ErrorBanner({ message, onRetry }) {
  return (
    <div className="error-banner" role="alert">
      <AlertTriangle size={18} aria-hidden="true" />
      <span>{message}</span>
      {onRetry && (
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => onRetry()}>
          Try again
        </button>
      )}
    </div>
  );
}
