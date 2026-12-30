import type { User, UserRole } from './user.types';

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  role: UserRole | null;
}

export interface ProtectedRouteConfig {
  allowedRoles: UserRole[];
  redirectTo?: string;
}

export interface AdminConfig {
  configuredAdminEmails: string[];
  allowMultipleAdmins: boolean;
}
