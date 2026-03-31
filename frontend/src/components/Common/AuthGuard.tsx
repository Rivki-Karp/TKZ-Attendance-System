import { Navigate, Outlet } from 'react-router-dom';
import { useAppSelector } from '../../hooks/useAppSelector';

/** Redirects unauthenticated users to /login; renders nested routes otherwise. */
export default function AuthGuard() {
  const user = useAppSelector((s) => s.auth.user);

  if (!user) return <Navigate to="/login" replace />;

  return <Outlet />;
}
