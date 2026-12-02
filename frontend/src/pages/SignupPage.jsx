import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Bike,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import AuthHero from '../components/AuthHero';
import Brand from '../components/Brand';
import SplashScreen from '../components/SplashScreen';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage, isApiConfigured } from '../api/client';
import { getDashboardPath } from '../utils/format';

const USERNAME_PATTERN = /^[a-z0-9._-]+$/;

const HERO_FEATURES = [
  { icon: <Bike size={17} />, label: 'See only the deliveries assigned to you' },
  { icon: <Smartphone size={17} />, label: 'One-tap status updates from your phone' },
  { icon: <ShieldCheck size={17} />, label: 'Secure sign-in for every shift' },
];

export default function SignupPage() {
  const { status, user, register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', username: '', password: '', confirm: '' });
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

  const validate = () => {
    const name = form.name.trim();
    const username = form.username.trim().toLowerCase();

    if (name.length < 2) return 'Enter your full name.';
    if (username.length < 3 || !USERNAME_PATTERN.test(username)) {
      return 'Username must be 3+ characters using letters, numbers, dots, underscores or hyphens.';
    }
    if (form.password.length < 8) return 'Password must be at least 8 characters.';
    if (form.password !== form.confirm) return 'Passwords do not match.';
    return '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const message = validate();
    if (message) {
      setError(message);
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const newUser = await register({
        name: form.name.trim(),
        username: form.username.trim().toLowerCase(),
        password: form.password,
      });
      navigate(getDashboardPath(newUser), { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <AuthHero
        eyebrow="Rider onboarding"
        title="Join the fleet. Deliver with clarity."
        description="Create your rider account to see assigned deliveries, update their status in one tap and close every shift with a clean history."
        features={HERO_FEATURES}
      />

      <section className="login-panel">
        <div className="login-mobile-brand">
          <Brand />
        </div>

        <div className="login-card">
          <div className="login-card-head">
            <h2>Create your account</h2>
            <p>Rider accounts are free and ready in under a minute.</p>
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

          <div className="signup-role">
            <span className="signup-role-icon" aria-hidden="true">
              <Bike size={18} />
            </span>
            <span className="signup-role-text">
              <strong>Rider account</strong>
              <small>Manager accounts are provisioned by ops.</small>
            </span>
          </div>

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="signup-name">Full name</label>
              <input
                id="signup-name"
                name="name"
                autoComplete="name"
                value={form.name}
                onChange={updateField('name')}
                placeholder="Aarav Sharma"
              />
            </div>

            <div className="field">
              <label htmlFor="signup-username">Username</label>
              <input
                id="signup-username"
                name="username"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck="false"
                value={form.username}
                onChange={updateField('username')}
                placeholder="aarav.rider"
              />
              <span className="field-hint">Letters, numbers, dots, underscores and hyphens.</span>
            </div>

            <div className="field">
              <label htmlFor="signup-password">Password</label>
              <div className="input-with-action">
                <input
                  id="signup-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={updateField('password')}
                  placeholder="At least 8 characters"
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

            <div className="field">
              <label htmlFor="signup-confirm">Confirm password</label>
              <input
                id="signup-confirm"
                name="confirm"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={form.confirm}
                onChange={updateField('confirm')}
                placeholder="Repeat your password"
              />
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
                  Creating account…
                </>
              ) : (
                'Create rider account'
              )}
            </button>
          </form>

          <p className="auth-footnote">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
