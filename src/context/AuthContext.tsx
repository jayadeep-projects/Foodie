import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import type {
  Address,
  LoginCredentials,
  RegisterPayload,
  User,
  UserRole,
} from '../types';

const ACTIVE_USER_KEY = 'foodie_active_user';
const REGISTERED_USERS_KEY = 'foodie_registered_users';

export interface StoredAccount {
  user: User;
  passwordHash: string;
}

export interface RegisteredAccountPreview {
  user: User;
  demoPassword: string;
}

export type LoginResult =
  | { success: true; user: User }
  | { success: false; error: string };

export interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  registeredAccounts: RegisteredAccountPreview[];
  login: (credentials: LoginCredentials) => LoginResult;
  register: (payload: RegisterPayload) => User;
  logout: () => void;
  saveAddress: (address: Address) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function encodeDemoPassword(raw: string): string {
  // Frontend demo-only encoding so registered accounts can be inspected in local demo mode.
  // In a real backend, always hash with bcrypt/Argon2 server-side and never return passwords.
  return btoa(unescape(encodeURIComponent(`foodie:${raw}`)));
}

function decodeDemoPassword(encoded: string): string {
  try {
    const decoded = decodeURIComponent(escape(atob(encoded)));
    return decoded.startsWith('foodie:') ? decoded.slice(7) : '';
  } catch {
    return '';
  }
}

function isValidRole(value: unknown): value is UserRole {
  return value === 'customer' || value === 'admin';
}

function isValidUser(value: unknown): value is User {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.fullName === 'string' &&
    typeof candidate.email === 'string' &&
    typeof candidate.phone === 'string' &&
    Array.isArray(candidate.addresses)
  );
}

function normalizeUser(raw: User): User {
  return {
    ...raw,
    role: isValidRole(raw.role) ? raw.role : 'customer',
  };
}

function loadActiveUser(): User | null {
  try {
    const raw = localStorage.getItem(ACTIVE_USER_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isValidUser(parsed) ? normalizeUser(parsed) : null;
  } catch {
    return null;
  }
}

function loadAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(REGISTERED_USERS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is StoredAccount =>
          typeof item === 'object' &&
          item !== null &&
          isValidUser((item as Record<string, unknown>).user) &&
          (item as StoredAccount).user.role !== ('tenant' as string) &&
          typeof (item as Record<string, unknown>).passwordHash === 'string'
      )
      .map((item) => ({
        user: normalizeUser(item.user),
        passwordHash: item.passwordHash,
      }));
  } catch {
    return [];
  }
}

/**
 * Strictly authenticates a login attempt against registered accounts only.
 * Unregistered users and mismatched passwords are always rejected.
 *
 * NOTE: Client-side verification is for local demo mode only. Production apps
 * must verify credentials and issue signed sessions on a secure backend.
 */
export function authenticateAccount(
  accounts: StoredAccount[],
  credentials: LoginCredentials
): LoginResult {
  const role: UserRole = credentials.role ?? 'customer';
  const email = credentials.email?.trim().toLowerCase() ?? '';
  const fullName = credentials.fullName?.trim() ?? '';
  const expectedHash = encodeDemoPassword(credentials.password);

  if (role === 'admin') {
    if (!email) {
      return {
        success: false,
        error: 'Please enter your registered admin email address.',
      };
    }

    const emailMatches = accounts.filter(
      (account) =>
        account.user.role === 'admin' &&
        account.user.email.toLowerCase() === email
    );

    if (emailMatches.length === 0) {
      return {
        success: false,
        error:
          'No registered admin account found with this email. Please register first.',
      };
    }

    const nameMatches = fullName
      ? emailMatches.filter(
          (account) =>
            account.user.fullName.toLowerCase() === fullName.toLowerCase()
        )
      : emailMatches;

    if (nameMatches.length === 0) {
      return {
        success: false,
        error: 'Full name does not match this registered admin account.',
      };
    }

    const matched = nameMatches.find(
      (account) => account.passwordHash === expectedHash
    );
    if (!matched) {
      return {
        success: false,
        error: 'Incorrect password. Please try again.',
      };
    }

    return { success: true, user: matched.user };
  }

  if (!fullName) {
    return {
      success: false,
      error: 'Please enter your registered full name.',
    };
  }

  const nameMatches = accounts.filter(
    (account) =>
      account.user.role === 'customer' &&
      account.user.fullName.toLowerCase() === fullName.toLowerCase()
  );

  if (nameMatches.length === 0) {
    return {
      success: false,
      error:
        'No registered customer account found with this name. Please register first.',
    };
  }

  const matched = nameMatches.find(
    (account) => account.passwordHash === expectedHash
  );
  if (!matched) {
    return {
      success: false,
      error: 'Incorrect password. Please try again.',
    };
  }

  return { success: true, user: matched.user };
}

/**
 * Persistent role-aware demo authentication context backed by localStorage.
 * Supports Customer and Admin (Foodie Owner) accounts.
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(loadActiveUser);
  const [accounts, setAccounts] = useState<StoredAccount[]>(loadAccounts);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(ACTIVE_USER_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(accounts));
    } catch {
      // Ignore storage errors
    }
  }, [accounts]);

  const registeredAccounts = useMemo<RegisteredAccountPreview[]>(
    () =>
      accounts.map((acc) => ({
        user: acc.user,
        demoPassword: decodeDemoPassword(acc.passwordHash),
      })),
    [accounts]
  );

  const login = useCallback(
    (credentials: LoginCredentials): LoginResult => {
      const result = authenticateAccount(accounts, credentials);
      if (result.success) {
        setUser(result.user);
      }
      return result;
    },
    [accounts]
  );

  const register = useCallback((payload: RegisterPayload): User => {
    const email = payload.email.trim().toLowerCase();
    const role: UserRole = payload.role ?? 'customer';
    const newUser: User = {
      id: `user-${Date.now()}`,
      fullName: payload.fullName.trim(),
      email,
      phone: payload.phone.trim(),
      role,
      addresses: [],
    };
    const nextAccount: StoredAccount = {
      user: newUser,
      passwordHash: encodeDemoPassword(payload.password),
    };
    setAccounts((prev) => [
      ...prev.filter(
        (acc) =>
          !(
            acc.user.email.toLowerCase() === email &&
            acc.user.role === role
          )
      ),
      nextAccount,
    ]);
    setUser(newUser);
    return newUser;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const saveAddress = useCallback((address: Address) => {
    setUser((prev) => {
      if (!prev) return prev;
      const alreadyExists = prev.addresses.some(
        (item) =>
          item.street.toLowerCase() === address.street.toLowerCase() &&
          item.zipCode === address.zipCode
      );
      if (alreadyExists) return prev;
      const updatedUser: User = {
        ...prev,
        addresses: [address, ...prev.addresses].slice(0, 5),
      };
      setAccounts((prevAccounts) =>
        prevAccounts.map((acc) =>
          acc.user.id === updatedUser.id ? { ...acc, user: updatedUser } : acc
        )
      );
      return updatedUser;
    });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      registeredAccounts,
      login,
      register,
      logout,
      saveAddress,
    }),
    [user, registeredAccounts, login, register, logout, saveAddress]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
