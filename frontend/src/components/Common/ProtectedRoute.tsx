import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAppSelector } from '../../hooks/useAppSelector';

interface Props {
  children: ReactNode;
}

/** Redirects unauthenticated users to /login. */
export default function ProtectedRoute({ children }: Props) {
  const token = useAppSelector((s) => s.auth.token);
  return token ? <>{children}</> : <Navigate to="/login" replace />;
}
