import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAppSelector } from '../../hooks/useAppSelector';
import type { UserRole } from '../../models/user';

interface Props {
  children: ReactNode;
  allowedRoles: UserRole[];
}

/** Redirects users whose role is not in allowedRoles to /dashboard. */
export default function RoleGuard({ children, allowedRoles }: Props) {
  const user = useAppSelector((s) => s.auth.user);

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
