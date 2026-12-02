import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Bike,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  Timer,
} from 'lucide-react';
import Brand from '../components/Brand';
import SplashScreen from '../components/SplashScreen';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage, isApiConfigured } from '../api/client';
import { getDashboardPath } from '../utils/format';

const DEMO_ACCOUNTS = [
  { label: 'Manager', username: 'manager', password: 'manager123' },
  { label: 'Rider 1', username: 'rider1', password: 'rider123' },
  { label: 'Rider 2', username: 'rider2', password: 'rider123' },
];

export default function LoginPage() {
  const { status, user, login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (status === 'loading') return <SplashScreen />;
  if (status === 'authenticated' && user) {
    return <Navigate to={getDashboardPath(user)} replace />;
  }

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setError('');
  };

  const fillDemo = (account) => {
    setForm({ username: account.username, password: account.password });
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.username.trim() || !form.password) {
      setError('Enter both your username and password.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const loggedInUser = await login(form.username.trim(), form.password);
      navigate(getDashboardPath(loggedInUser), { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <section className="login-hero" aria-label="About Zomato Ops Pro">
        <div className="login-hero-inner">
          <Brand light />

          <div className="hero-copy">
            <p className="eyebrow light">Kitchen · Dispatch · Riders</p>
            <h1>Run the kitchen. Track every rider.</h1>
            <p>
              One console for live order status, rider assignment and doorstep delivery — no
              spreadsheets, no radio calls.
            </p>
          </div>

          <ul className="hero-features">
            <li>
              <span className="hero-icon" aria-hidden="true">
                <Timer size={17} />
              </span>
              Live prep-to-doorstep status
            </li>
            <li>
              <span className="hero-icon" aria-hidden="true">
                <Bike size={17} />
              </span>
              One-tap rider updates
            </li>
            <li>
              <span className="hero-icon" aria-hidden="true">
                <ShieldCheck size={17} />
              </span>
              Role-based access for every shift
            </li>
          </ul>

          <p className="hero-footnote">Built with React, Express and MongoDB.</p>
        </div>
      </section>

      <section className="login-panel">
        <div className="login-mobile-brand">
          <Brand />
        </div>

        <div className="login-card">
          <div className="login-card-head">
            <h2>Welcome back</h2>
            <p>Sign in to the operations console.</p>
          </div>

          {!isApiConfigured && (
            <div className="notice notice-warn">
              <AlertCircle size={17} aria-hidden="true" />
              <div>
                <strong>API is not configured</strong>
                <p>
                  Set <code>VITE_API_URL</code> to your deployed API (ending in <code>/api</code>)
                  and redeploy the frontend.
                </p>
              </div>
            </div>
          )}

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="login-username">Username</label>
              <input
                id="login-username"
                name="username"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck="false"
                value={form.username}
                onChange={updateField('username')}
                placeholder="manager"
              />
            </div>

            <div className="field">
              <label htmlFor="login-password">Password</label>
              <div className="input-with-action">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={form.password}
                  onChange={updateField('password')}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  className="input-action"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 size={18} className="spin" aria-hidden="true" />
                  Signing in…
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </form>

          <div className="demo-accounts">
            <span className="demo-label">Demo accounts</span>
            <div className="demo-buttons">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.username}
                  type="button"
                  className="demo-chip"
                  onClick={() => fillDemo(account)}
                  title={`${account.username} / ${account.password}`}
                >
                  {account.label}
                </button>
              ))}
            </div>
            <p className="demo-hint">
              Manager: <code>manager / manager123</code> · Rider: <code>rider1 / rider123</code>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
