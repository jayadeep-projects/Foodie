import { Link, Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types';

export interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  redirectTo?: string;
  children: ReactNode;
}

/**
 * Reusable route guard controlling navigation for authenticated & role-restricted routes.
 *
 * Note: Client-side route guards improve UX only — production APIs must enforce
 * authentication and role authorization on the backend.
 */
export function ProtectedRoute({
  allowedRoles,
  redirectTo = '/login',
  children,
}: ProtectedRouteProps) {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to={redirectTo}
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <main className="stage-placeholder">
        <div className="stage-placeholder__card">
          <span className="stage-placeholder__badge">
            <ShieldAlert size={14} /> Restricted Area
          </span>
          <h1 className="stage-placeholder__title">Admin access required</h1>
          <p className="stage-placeholder__desc">
            You are currently signed in as <strong>{user.fullName}</strong> (
            {user.role}). Only authorized <strong>Admin</strong> accounts can open
            the Foodie Admin Dashboard.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/" className="btn btn-primary">
              <ArrowLeft size={16} /> Back to Homepage
            </Link>
            <Link to="/login" className="btn btn-outline">
              Switch Account
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
