import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  Shield,
  User as UserIcon,
  UtensilsCrossed,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { RegisterPayload, UserRole } from '../../types';
import {
  isStrongPassword,
  isValidEmail,
  isValidIndianPhone,
} from '../../utils/validation';
import '../Login/Auth.css';

interface RegisterProps {
  onNotify: (message: string) => void;
}

interface RegisterFormState extends RegisterPayload {
  role: UserRole;
  confirmPassword: string;
  acceptTerms: boolean;
}

interface RegisterErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
  acceptTerms?: string;
}

type PasswordStrength = {
  score: number;
  label: string;
  tone: 'weak' | 'fair' | 'good' | 'strong';
};

const ROLE_OPTIONS: { id: UserRole; label: string }[] = [
  { id: 'customer', label: 'Customer' },
  { id: 'admin', label: 'Admin' },
];

const AUTH_BANNER_IMAGE =
  'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=80';

function getPasswordStrength(password: string): PasswordStrength {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score: Math.max(score, 1), label: 'Weak', tone: 'weak' };
  if (score === 2) return { score, label: 'Fair', tone: 'fair' };
  if (score === 3) return { score, label: 'Good', tone: 'good' };
  return { score, label: 'Strong', tone: 'strong' };
}

function validateRegister(values: RegisterFormState): RegisterErrors {
  const errors: RegisterErrors = {};

  if (!values.fullName.trim()) {
    errors.fullName = 'Please enter your full name.';
  } else if (values.fullName.trim().length < 2) {
    errors.fullName = 'Name must be at least 2 characters.';
  }

  if (!values.email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!isValidEmail(values.email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.phone.trim()) {
    errors.phone = 'Please enter your mobile number.';
  } else if (!isValidIndianPhone(values.phone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  }

  if (!values.password) {
    errors.password = 'Please create a password.';
  } else if (values.password.length < 8) {
    errors.password = 'Password must be at least 8 characters.';
  } else if (!isStrongPassword(values.password)) {
    errors.password = 'Include at least one uppercase letter and one number.';
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (!values.acceptTerms) {
    errors.acceptTerms = 'You must accept the terms to create an account.';
  }

  return errors;
}

export function Register({ onNotify }: RegisterProps) {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState<RegisterFormState>({
    role: 'customer',
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  });
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [submitted, setSubmitted] = useState<boolean>(false);

  const strength = useMemo(
    () => getPasswordStrength(form.password),
    [form.password]
  );

  const handleFieldChange = <K extends keyof RegisterFormState>(
    field: K,
    value: RegisterFormState[K]
  ) => {
    const next = { ...form, [field]: value };
    setForm(next);
    if (submitted) {
      setErrors(validateRegister(next));
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    const nextErrors = validateRegister(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const created = register({
      role: form.role,
      fullName: form.fullName,
      email: form.email,
      phone: form.phone,
      password: form.password,
    });
    onNotify(
      `Registered ${created.fullName} as ${created.role}! Credentials are now visible on the Login page.`
    );
    navigate(created.role === 'admin' ? '/admin/dashboard' : '/');
  };

  return (
    <main className="auth-page">
      <div className="auth-card">
        <aside className="auth-visual">
          <img
            src={AUTH_BANNER_IMAGE}
            alt="Woodfire artisan pizza"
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
            <h2>Register your Foodie account.</h2>
            <p>
              Sign up as a Customer to order meals, or as an Admin (Foodie Owner)
              to oversee the platform.
            </p>
            <ul className="auth-visual__perks">
              <li>
                <CheckCircle2 size={16} /> Registered name &amp; password available on Login
              </li>
              <li>
                <CheckCircle2 size={16} /> Dedicated dashboard for Admin
              </li>
              <li>
                <CheckCircle2 size={16} /> Persistent sessions via localStorage
              </li>
            </ul>
          </div>
        </aside>

        <section className="auth-form-panel">
          <header className="auth-form-panel__header">
            <h1>Create your account</h1>
            <p>Choose your role and enter your registration details below.</p>
          </header>

          {/* Role Tabs */}
          <div className="role-tabs" role="tablist" aria-label="Registration role">
            {ROLE_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={form.role === option.id}
                className={`role-tab ${
                  form.role === option.id ? 'role-tab--active' : ''
                }`}
                onClick={() => handleFieldChange('role', option.id)}
              >
                {option.id === 'customer' && <UserIcon size={14} />}
                {option.id === 'admin' && <Shield size={14} />}
                {option.label}
              </button>
            ))}
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="reg-name">
                {form.role === 'admin' ? 'Admin / Owner name' : 'Full name'}
              </label>
              <div className="input-wrap">
                <UserIcon size={17} className="input-wrap__icon" aria-hidden="true" />
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  className={`form-input ${errors.fullName ? 'form-input--error' : ''}`}
                  placeholder="Aarav Sharma"
                  value={form.fullName}
                  onChange={(event) => handleFieldChange('fullName', event.target.value)}
                  aria-invalid={Boolean(errors.fullName)}
                />
              </div>
              {errors.fullName && (
                <span className="form-error" role="alert">
                  <AlertCircle size={14} /> {errors.fullName}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="reg-email">Email address</label>
              <div className="input-wrap">
                <Mail size={17} className="input-wrap__icon" aria-hidden="true" />
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  className={`form-input ${errors.email ? 'form-input--error' : ''}`}
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(event) => handleFieldChange('email', event.target.value)}
                  aria-invalid={Boolean(errors.email)}
                />
              </div>
              {errors.email && (
                <span className="form-error" role="alert">
                  <AlertCircle size={14} /> {errors.email}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="reg-phone">Phone number</label>
              <div className="input-wrap">
                <Phone size={17} className="input-wrap__icon" aria-hidden="true" />
                <input
                  id="reg-phone"
                  type="tel"
                  autoComplete="tel"
                  className={`form-input ${errors.phone ? 'form-input--error' : ''}`}
                  placeholder="9876543210"
                  value={form.phone}
                  onChange={(event) => handleFieldChange('phone', event.target.value)}
                  aria-invalid={Boolean(errors.phone)}
                />
              </div>
              {errors.phone && (
                <span className="form-error" role="alert">
                  <AlertCircle size={14} /> {errors.phone}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="reg-password">Password</label>
              <div className="input-wrap">
                <Lock size={17} className="input-wrap__icon" aria-hidden="true" />
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`form-input form-input--with-toggle ${
                    errors.password ? 'form-input--error' : ''
                  }`}
                  placeholder="Min 8 chars, uppercase & number"
                  value={form.password}
                  onChange={(event) => handleFieldChange('password', event.target.value)}
                  aria-invalid={Boolean(errors.password)}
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
              {form.password.length > 0 && (
                <div className="strength-meter" aria-live="polite">
                  <div className="strength-meter__bars">
                    {[1, 2, 3, 4].map((level) => (
                      <span
                        key={level}
                        className={`strength-meter__bar ${
                          level <= strength.score
                            ? `strength-meter__bar--${strength.tone}`
                            : ''
                        }`}
                      />
                    ))}
                  </div>
                  <span className="strength-meter__label">
                    Password strength: {strength.label}
                  </span>
                </div>
              )}
              {errors.password && (
                <span className="form-error" role="alert">
                  <AlertCircle size={14} /> {errors.password}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="reg-confirm">Confirm password</label>
              <div className="input-wrap">
                <Lock size={17} className="input-wrap__icon" aria-hidden="true" />
                <input
                  id="reg-confirm"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`form-input form-input--with-toggle ${
                    errors.confirmPassword ? 'form-input--error' : ''
                  }`}
                  placeholder="Re-enter your password"
                  value={form.confirmPassword}
                  onChange={(event) =>
                    handleFieldChange('confirmPassword', event.target.value)
                  }
                  aria-invalid={Boolean(errors.confirmPassword)}
                />
                <button
                  type="button"
                  className="input-wrap__toggle"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword
                      ? 'Hide confirm password'
                      : 'Show confirm password'
                  }
                >
                  {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.confirmPassword && (
                <span className="form-error" role="alert">
                  <AlertCircle size={14} /> {errors.confirmPassword}
                </span>
              )}
            </div>

            <div className="form-field">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={form.acceptTerms}
                  onChange={(event) =>
                    handleFieldChange('acceptTerms', event.target.checked)
                  }
                />
                <span>
                  I agree to Foodie&apos;s Terms of Service &amp; Privacy Policy
                </span>
              </label>
              {errors.acceptTerms && (
                <span className="form-error" role="alert">
                  <AlertCircle size={14} /> {errors.acceptTerms}
                </span>
              )}
            </div>

            <button type="submit" className="btn btn-primary auth-submit">
              Register as {form.role.charAt(0).toUpperCase() + form.role.slice(1)}{' '}
              <ArrowRight size={17} />
            </button>
          </form>

          <p className="auth-footer">
            Already have an account?{' '}
            <Link to="/login" className="form-link">
              Log in
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
