import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../store/auth';

export default function AdminRoute({ children }: { children: ReactNode }) {
  const { user, accessToken } = useAuth();

  if (!accessToken) return <Navigate to="/login" replace />;
  if (user?.role !== 'ADMIN') return <Navigate to="/" replace />;
  return <>{children}</>;
}
