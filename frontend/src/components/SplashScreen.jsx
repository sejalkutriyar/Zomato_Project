import Brand from './Brand';

export default function SplashScreen() {
  return (
    <div className="splash-screen" role="status" aria-live="polite">
      <Brand />
      <span className="spinner" aria-hidden="true" />
      <p>Restoring your session…</p>
    </div>
  );
}
