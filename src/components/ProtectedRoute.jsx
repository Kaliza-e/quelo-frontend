import { Navigate, Outlet } from 'react-router-dom';
import { useAuth, normalizeQueloRole, getDefaultRouteForRole } from '../contexts/AuthContext';
import { QueloSplash } from './brand/QueloBrand';

const ProtectedRoute = ({ allowedRoles, children }) => {
  const { user, isAuthenticated, initializing } = useAuth();

  if (initializing) {
    return <QueloSplash message="Verifying your session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const normalized = normalizeQueloRole(user?.role);

  if (allowedRoles && !allowedRoles.includes(normalized)) {
    return <Navigate to={getDefaultRouteForRole(normalized)} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
};

export default ProtectedRoute;
