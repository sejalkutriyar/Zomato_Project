import { Link } from 'react-router-dom';
import Brand from '../components/Brand';

export default function NotFoundPage() {
  return (
    <div className="fatal-screen">
      <Brand />
      <p className="eyebrow">404</p>
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist or has moved.</p>
      <Link className="btn btn-primary" to="/">
        Back to console
      </Link>
    </div>
  );
}
