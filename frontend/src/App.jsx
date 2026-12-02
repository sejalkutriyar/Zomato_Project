import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import SplashScreen from './components/SplashScreen';
import LoginPage from './pages/LoginPage';
import ManagerDashboard from './pages/ManagerDashboard';
import NotFoundPage from './pages/NotFoundPage';
import PartnerDashboard from './pages/PartnerDashboard';
import SignupPage from './pages/SignupPage';
import { useAuth } from './hooks/useAuth';
import { getDashboardPath } from './utils/format';

function HomeRedirect() {
  const { status, user } = useAuth();

  if (status === 'loading') return <SplashScreen />;
  if (status !== 'authenticated' || !user) return <Navigate to="/login" replace />;
  return <Navigate to={getDashboardPath(user)} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/" element={<HomeRedirect />} />
      <Route
        path="/manager"
        element={
          <ProtectedRoute role="manager">
            <ManagerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/partner"
        element={
          <ProtectedRoute role="partner">
            <PartnerDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
