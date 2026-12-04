import { Navigate, useLocation } from 'react-router-dom';
import { hasAuthToken } from '../utils/auth';

export default function ProtectedRoute({ children }) {
  const location = useLocation();

  if (!hasAuthToken()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
