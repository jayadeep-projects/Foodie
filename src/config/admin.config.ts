import type { AdminConfig } from '../types/auth.types';

const DEFAULT_ADMIN_EMAIL = 'admin@foodie.com';

function parseConfiguredAdminEmails(): string[] {
  const rawEnv: string | undefined = import.meta.env.VITE_ADMIN_EMAILS;
  if (!rawEnv || !rawEnv.trim()) {
    return [DEFAULT_ADMIN_EMAIL];
  }
  const parsed = rawEnv
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter((email) => email.length > 0);
  return parsed.length > 0 ? parsed : [DEFAULT_ADMIN_EMAIL];
}

/**
 * Configurable Admin email registry supporting multiple admins via VITE_ADMIN_EMAILS
 * (comma-separated in `.env`).
 *
 * SECURITY NOTE: Frontend email matching is strictly for local demo/UX routing.
 * A production backend must verify credentials and return a trusted signed role.
 */
export const ADMIN_CONFIG: AdminConfig = {
  configuredAdminEmails: parseConfiguredAdminEmails(),
  allowMultipleAdmins: true,
};

export function isConfiguredAdminEmail(
  email: string,
  allowedEmails: readonly string[] = ADMIN_CONFIG.configuredAdminEmails
): boolean {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  return allowedEmails.some((allowed) => allowed.trim().toLowerCase() === normalized);
}
