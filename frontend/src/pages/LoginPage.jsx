import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Bike,
  ChefHat,
  Eye,
  EyeOff,
  Info,
  Loader2,
  ShieldCheck,
  Timer,
} from 'lucide-react';
import AuthHero from '../components/AuthHero';
import Brand from '../components/Brand';
import SplashScreen from '../components/SplashScreen';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage, isApiConfigured } from '../api/client';
import { isGoogleConfigured, requestGoogleAccessToken } from '../utils/google';
import { getDashboardPath } from '../utils/format';

const ROLE_OPTIONS = [
  { value: 'manager', label: 'Manager', hint: 'Kitchen ops' },
  { value: 'partner', label: 'Rider', hint: 'On the road' },
];

const DEMO_ACCOUNTS = [
  { role: 'manager', label: 'Manager', username: 'manager', password: 'manager123' },
  { role: 'partner', label: 'Rider 1', username: 'rider1', password: 'rider123' },
  { role: 'partner', label: 'Rider 2', username: 'rider2', password: 'rider123' },
];

const HERO_FEATURES = [
  { icon: <Timer size={17} />, label: 'Live prep-to-doorstep status' },
  { icon: <Bike size={17} />, label: 'One-tap rider updates' },
  { icon: <ShieldCheck size={17} />, label: 'Role-based access for every shift' },
];

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
      />
      <path
        fill="#FF3D00"
        d="m6.306 14.691 6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
      />
    </svg>
  );
}

export default function LoginPage() {
  const { status, user, login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('manager');
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [googleMessage, setGoogleMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  if (status === 'loading') return <SplashScreen />;
  if (status === 'authenticated' && user) {
    return <Navigate to={getDashboardPath(user)} replace />;
  }

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setError('');
  };

  const selectRole = (value) => {
    setRole(value);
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

  const handleGoogle = async () => {
    if (googleLoading || submitting) return;
    if (!isGoogleConfigured) {
      setGoogleMessage(
        'Google sign-in is not switched on in this deployment yet. Use a demo account below, or connect Google in the project settings.'
      );
      return;
    }

    setGoogleLoading(true);
    setGoogleMessage('');
    try {
      const accessToken = await requestGoogleAccessToken();
      const loggedInUser = await loginWithGoogle(accessToken);
      navigate(getDashboardPath(loggedInUser), { replace: true });
    } catch (requestError) {
      setGoogleMessage(getErrorMessage(requestError));
    } finally {
      setGoogleLoading(false);
    }
  };

  const roleAccounts = DEMO_ACCOUNTS.filter((account) => account.role === role);
  const demoHint = roleAccounts[0];

  return (
    <div className="login-page">
      <AuthHero
        eyebrow="Kitchen · Dispatch · Riders"
        title="Run the kitchen. Track every rider."
        description="One console for live order status, rider assignment and doorstep delivery — no spreadsheets, no radio calls."
        features={HERO_FEATURES}
      />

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

          <div className="role-switch" role="tablist" aria-label="Choose your dashboard">
            {ROLE_OPTIONS.map(({ value, label, hint }) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={role === value}
                className={`role-option${role === value ? ' active' : ''}`}
                onClick={() => selectRole(value)}
              >
                <span className="role-option-icon" aria-hidden="true">
                  {value === 'manager' ? <ChefHat size={18} /> : <Bike size={18} />}
                </span>
                <span className="role-option-text">
                  <strong>{label}</strong>
                  <small>{hint}</small>
                </span>
              </button>
            ))}
          </div>

          <button
            type="button"
            className="btn-google"
            onClick={handleGoogle}
            disabled={googleLoading || submitting}
          >
            {googleLoading ? (
              <Loader2 size={18} className="spin" aria-hidden="true" />
            ) : (
              <GoogleIcon />
            )}
            {googleLoading ? 'Connecting to Google…' : 'Continue with Google'}
          </button>

          {googleMessage && (
            <p className="google-note" role="status">
              <Info size={15} aria-hidden="true" />
              {googleMessage}
            </p>
          )}

          <div className="login-divider" aria-hidden="true">
            or sign in with username
          </div>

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
                placeholder={role === 'manager' ? 'manager' : 'rider1'}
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
                `Sign in as ${role === 'manager' ? 'Manager' : 'Rider'}`
              )}
            </button>
          </form>

          <p className="auth-footnote">
            New here? <Link to="/signup">Create an account</Link>
          </p>

          <div className="demo-accounts">
            <span className="demo-label">
              {role === 'manager' ? 'Manager demo' : 'Rider demos'}
            </span>
            <div className="demo-buttons">
              {roleAccounts.map((account) => (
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
              <code>
                {demoHint.username} / {demoHint.password}
              </code>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
