import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute() {
  const { admin, ready } = useAuth();

  if (!ready) return <div className="page-loading">Loading…</div>;
  if (!admin) return <Navigate to="/login" replace />;
  return <Outlet />;
}
