import { LogOut, RefreshCw } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Brand from './Brand';
import { useAuth } from '../hooks/useAuth';
import { formatRelative, getDashboardPath, initials } from '../utils/format';

export default function AppHeader({ syncedAt, refreshing = false, onRefresh }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="app-header">
      <div className="header-inner">
        <Link to={getDashboardPath(user)} className="brand-link" aria-label="Zomato Ops Pro home">
          <Brand />
        </Link>

        <div className="header-tools">
          {onRefresh && (
            <span className="sync-indicator" aria-live="polite">
              {refreshing ? (
                <RefreshCw size={13} className="spin" aria-hidden="true" />
              ) : (
                <span className="live-dot" aria-hidden="true" />
              )}
              {syncedAt ? `Synced ${formatRelative(syncedAt)}` : 'Connecting…'}
            </span>
          )}

          {onRefresh && (
            <button
              type="button"
              className="btn btn-ghost btn-icon-only"
              onClick={() => onRefresh()}
              aria-label="Refresh data"
              title="Refresh data"
            >
              <RefreshCw size={17} className={refreshing ? 'spin' : ''} />
            </button>
          )}

          <div className="user-chip">
            <span className="avatar" aria-hidden="true">
              {initials(user.name)}
            </span>
            <span className="user-meta">
              <strong>{user.name}</strong>
              <span>{user.role === 'manager' ? 'Manager' : 'Delivery partner'}</span>
            </span>
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-icon-only"
            onClick={handleLogout}
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </header>
  );
}
