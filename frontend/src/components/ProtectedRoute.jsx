import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getDashboardPath } from '../utils/format';
import SplashScreen from './SplashScreen';

export default function ProtectedRoute({ role, children }) {
  const { status, user } = useAuth();

  if (status === 'loading') {
    return <SplashScreen />;
  }

  if (status !== 'authenticated' || !user) {
    return <Navigate to="/login" replace />;
  }

  if (role && user.role !== role) {
    return <Navigate to={getDashboardPath(user)} replace />;
  }

  return children;
}
