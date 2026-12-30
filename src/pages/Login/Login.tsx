import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Shield,
  User as UserIcon,
  UtensilsCrossed,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { RegisteredAccountPreview } from '../../context/AuthContext';
import type { LoginCredentials, UserRole } from '../../types';
import { isValidEmail } from '../../utils/validation';
import './Auth.css';

interface LoginProps {
  onNotify: (message: string) => void;
}

interface LoginErrors {
  fullName?: string;
  email?: string;
  password?: string;
}

const ROLE_OPTIONS: { id: UserRole; label: string }[] = [
  { id: 'customer', label: 'Customer' },
  { id: 'admin', label: 'Admin' },
];

const AUTH_BANNER_IMAGE =
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80';

function validateLogin(
  credentials: LoginCredentials,
  selectedRole: UserRole
): LoginErrors {
  const errors: LoginErrors = {};

  if (!credentials.fullName || credentials.fullName.trim().length < 2) {
    errors.fullName =
      selectedRole === 'admin'
        ? 'Please enter your registered full name.'
        : 'Please enter your full name.';
  }

  if (selectedRole === 'admin') {
    if (!credentials.email?.trim()) {
      errors.email = 'Please enter your email address.';
    } else if (!isValidEmail(credentials.email)) {
      errors.email = 'Please enter a valid email address.';
    }
  }

  if (!credentials.password) {
    errors.password = 'Please enter your password.';
  } else if (credentials.password.length < 6) {
    errors.password = 'Password must be at least 6 characters long.';
  }

  return errors;
}

function getRoleSubtitle(role: UserRole): string {
  switch (role) {
    case 'admin':
      return 'Sign in as the Foodie platform owner (Admin) to manage everything.';
    case 'customer':
    default:
      return 'Log in to your Foodie account to continue ordering.';
  }
}

export function Login({ onNotify }: LoginProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, registeredAccounts } = useAuth();
  const redirectState = location.state as { from?: string } | null;
  const [selectedRole, setSelectedRole] = useState<UserRole>('customer');
  const [credentials, setCredentials] = useState<LoginCredentials>({
    fullName: '',
    email: '',
    password: '',
    role: 'customer',
  });
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [revealSavedPasswords, setRevealSavedPasswords] = useState<boolean>(false);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [authError, setAuthError] = useState<string>('');
  const [touched, setTouched] = useState<{
    fullName: boolean;
    email: boolean;
    password: boolean;
  }>({
    fullName: false,
    email: false,
    password: false,
  });

  const matchingAccounts = useMemo<RegisteredAccountPreview[]>(() => {
    const forRole = registeredAccounts.filter(
      (acc) => acc.user.role === selectedRole
    );
    return forRole.length > 0 ? forRole : registeredAccounts;
  }, [registeredAccounts, selectedRole]);

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setCredentials((prev) => ({ ...prev, role }));
    setErrors({});
    setAuthError('');
  };

  const handleChange = (
    field: 'fullName' | 'email' | 'password',
    value: string
  ) => {
    const next = { ...credentials, [field]: value };
    setCredentials(next);
    setAuthError('');
    if (touched[field]) {
      setErrors(validateLogin(next, selectedRole));
    }
  };

  const handleBlur = (field: 'fullName' | 'email' | 'password') => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validateLogin(credentials, selectedRole));
  };

  const handleFillSavedAccount = (account: RegisteredAccountPreview) => {
    setSelectedRole(account.user.role);
    setCredentials({
      fullName: account.user.fullName,
      email: account.user.email,
      password: account.demoPassword,
      role: account.user.role,
    });
    setShowPassword(false);
    setErrors({});
    setAuthError('');
    onNotify(
      `Loaded registered ${account.user.role} credentials for ${account.user.fullName}.`
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({ fullName: true, email: true, password: true });
    const nextErrors = validateLogin(credentials, selectedRole);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const result = login({ ...credentials, role: selectedRole });
    if (!result.success) {
      setAuthError(result.error);
      onNotify(result.error);
      return;
    }

    setAuthError('');
    const signedInUser = result.user;
    onNotify(
      `Welcome back, ${signedInUser.fullName} (${signedInUser.role})!`
    );
    if (signedInUser.role === 'admin') {
      const target =
        redirectState?.from && redirectState.from.startsWith('/admin')
          ? redirectState.from
          : '/admin/dashboard';
      navigate(target, { replace: true });
      return;
    }
    navigate('/');
  };

  return (
    <main className="auth-page">
      <div className="auth-card">
        <aside className="auth-visual">
          <img
            src={AUTH_BANNER_IMAGE}
            alt="Freshly plated meal"
            className="auth-visual__img"
          />
          <div className="auth-visual__overlay" aria-hidden="true" />
          <div className="auth-visual__content">
            <div className="auth-visual__brand">
              <span className="auth-visual__brand-mark">
                <UtensilsCrossed size={18} strokeWidth={2.4} />
              </span>
              Foodie.
            </div>
            <h2>One portal for customers &amp; admins.</h2>
            <p>
              Sign in as a hungry customer or as the Foodie platform owner (Admin)
              to manage restaurants, orders, and accounts.
            </p>
            <ul className="auth-visual__perks">
              <li>
                <CheckCircle2 size={16} /> Customer ordering &amp; order history
              </li>
              <li>
                <CheckCircle2 size={16} /> Admin platform &amp; account overview
              </li>
              <li>
                <CheckCircle2 size={16} /> Persistent sessions via localStorage
              </li>
            </ul>
          </div>
        </aside>

        <section className="auth-form-panel">
          <header className="auth-form-panel__header">
            <h1>Welcome back</h1>
            <p>{getRoleSubtitle(selectedRole)}</p>
          </header>

          {/* Role Tabs */}
          <div className="role-tabs" role="tablist" aria-label="Account role">
            {ROLE_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={selectedRole === option.id}
                className={`role-tab ${
                  selectedRole === option.id ? 'role-tab--active' : ''
                }`}
                onClick={() => handleRoleSelect(option.id)}
              >
                {option.id === 'customer' && <UserIcon size={14} />}
                {option.id === 'admin' && <Shield size={14} />}
                {option.label}
              </button>
            ))}
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {authError && (
              <div className="auth-error-banner" role="alert">
                <AlertCircle size={17} className="auth-error-banner__icon" aria-hidden="true" />
                <div className="auth-error-banner__body">
                  <span>{authError}</span>
                  {authError.toLowerCase().includes('register first') && (
                    <Link to="/register" className="auth-error-banner__link">
                      Register here →
                    </Link>
                  )}
                </div>
              </div>
            )}

            {/* Full Name (visible right in the login form for Customer & Admin) */}
            <div className="form-field">
              <label htmlFor="login-name">Full name</label>
              <div className="input-wrap">
                <UserIcon size={17} className="input-wrap__icon" aria-hidden="true" />
                <input
                  id="login-name"
                  type="text"
                  autoComplete="name"
                  className={`form-input ${errors.fullName ? 'form-input--error' : ''}`}
                  placeholder={
                    selectedRole === 'admin'
                      ? 'Foodie Owner Name'
                      : 'Your name'
                  }
                  value={credentials.fullName ?? ''}
                  onChange={(event) => handleChange('fullName', event.target.value)}
                  onBlur={() => handleBlur('fullName')}
                  aria-invalid={Boolean(errors.fullName)}
                />
              </div>
              {errors.fullName && (
                <span className="form-error" role="alert">
                  <AlertCircle size={14} /> {errors.fullName}
                </span>
              )}
            </div>

            {selectedRole === 'admin' && (
              <div className="form-field">
                <label htmlFor="login-email">Email address</label>
                <div className="input-wrap">
                  <Mail size={17} className="input-wrap__icon" aria-hidden="true" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    className={`form-input ${errors.email ? 'form-input--error' : ''}`}
                    placeholder="you@example.com"
                    value={credentials.email ?? ''}
                    onChange={(event) => handleChange('email', event.target.value)}
                    onBlur={() => handleBlur('email')}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'login-email-error' : undefined}
                  />
                </div>
                {errors.email && (
                  <span id="login-email-error" className="form-error" role="alert">
                    <AlertCircle size={14} /> {errors.email}
                  </span>
                )}
              </div>
            )}

            <div className="form-field">
              <label htmlFor="login-password">Password</label>
              <div className="input-wrap">
                <Lock size={17} className="input-wrap__icon" aria-hidden="true" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className={`form-input form-input--with-toggle ${
                    errors.password ? 'form-input--error' : ''
                  }`}
                  placeholder="Enter your password"
                  value={credentials.password}
                  onChange={(event) => handleChange('password', event.target.value)}
                  onBlur={() => handleBlur('password')}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password ? 'login-password-error' : undefined
                  }
                />
                <button
                  type="button"
                  className="input-wrap__toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && (
                <span id="login-password-error" className="form-error" role="alert">
                  <AlertCircle size={14} /> {errors.password}
                </span>
              )}
            </div>

            <div className="form-row">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                />
                Remember me
              </label>
              <button
                type="button"
                className="form-link"
                onClick={() =>
                  onNotify('Password reset links require backend API integration.')
                }
              >
                Forgot password?
              </button>
            </div>

            <button type="submit" className="btn btn-primary auth-submit">
              Log in as {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)}{' '}
              <ArrowRight size={17} />
            </button>
          </form>

          {/* Registered Accounts Panel (shows Name & Password for registered Admin/Customer) */}
          {matchingAccounts.length > 0 && (
            <div className="saved-accounts">
              <div className="saved-accounts__header">
                <h3>Registered Accounts</h3>
                <button
                  type="button"
                  className="saved-accounts__toggle"
                  onClick={() => setRevealSavedPasswords((prev) => !prev)}
                >
                  {revealSavedPasswords ? <EyeOff size={13} /> : <Eye size={13} />}
                  {revealSavedPasswords ? 'Hide passwords' : 'Show passwords'}
                </button>
              </div>

              <div className="saved-accounts__list">
                {matchingAccounts.map((acc) => (
                  <div
                    key={`${acc.user.role}-${acc.user.id}`}
                    className="saved-account-row"
                  >
                    <div className="saved-account-row__info">
                      <div className="saved-account-row__top">
                        <strong>{acc.user.fullName}</strong>
                        <span className={`role-badge role-badge--${acc.user.role}`}>
                          {acc.user.role}
                        </span>
                      </div>
                      {acc.user.role === 'admin' && (
                        <div className="saved-account-row__cred">
                          {acc.user.email}
                        </div>
                      )}
                      <div className="saved-account-row__cred">
                        Password:{' '}
                        <code>
                          {revealSavedPasswords
                            ? acc.demoPassword || '••••••'
                            : '••••••••'}
                        </code>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline saved-account-row__fill"
                      onClick={() => handleFillSavedAccount(acc)}
                    >
                      Fill
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="auth-footer">
            New to Foodie?{' '}
            <Link to="/register" className="form-link">
              Register as Customer or Admin
            </Link>
          </p>

          <p className="auth-demo-note">
            Local demo mode: registered names &amp; passwords are shown above for
            testing only. Production apps must hash passwords on a secure backend.
          </p>
        </section>
      </div>
    </main>
  );
}
