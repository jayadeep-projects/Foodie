import { describe, expect, it } from 'vitest';
import { ADMIN_CONFIG, isConfiguredAdminEmail } from '../config/admin.config';
import {
  authenticateAccount,
  encodeDemoPassword,
} from '../context/AuthContext';
import type { StoredAccount } from '../context/AuthContext';

const sampleAccounts: StoredAccount[] = [
  {
    user: {
      id: 'cust-1',
      fullName: 'Aarav Sharma',
      email: 'aarav@example.com',
      phone: '9876543210',
      role: 'customer',
      addresses: [],
    },
    passwordHash: encodeDemoPassword('Customer@123'),
  },
  {
    user: {
      id: 'admin-1',
      fullName: 'Priya Nair',
      email: 'admin@foodie.com',
      phone: '9876500000',
      role: 'admin',
      addresses: [],
    },
    passwordHash: encodeDemoPassword('Admin@123'),
  },
];

describe('Admin Configuration & Multi-Admin Support', () => {
  it('supports multiple configured admins', () => {
    expect(ADMIN_CONFIG.allowMultipleAdmins).toBe(true);
    expect(ADMIN_CONFIG.configuredAdminEmails.length).toBeGreaterThanOrEqual(1);
  });

  it('matches configured admin emails case-insensitively with trimming', () => {
    const allowed = ['owner@foodie.com', 'ops@foodie.com'];
    expect(isConfiguredAdminEmail('OWNER@foodie.com', allowed)).toBe(true);
    expect(isConfiguredAdminEmail('  ops@foodie.com  ', allowed)).toBe(true);
    expect(isConfiguredAdminEmail('customer@foodie.com', allowed)).toBe(false);
    expect(isConfiguredAdminEmail('', allowed)).toBe(false);
  });
});

describe('Strict Registration-Required Authentication', () => {
  it('rejects unregistered customer and admin login attempts', () => {
    const custResult = authenticateAccount(sampleAccounts, {
      role: 'customer',
      fullName: 'Ghost User',
      password: 'Password123',
    });
    expect(custResult.success).toBe(false);
    if (!custResult.success) {
      expect(custResult.error.toLowerCase()).toContain('register first');
    }

    const adminResult = authenticateAccount(sampleAccounts, {
      role: 'admin',
      fullName: 'Unknown Admin',
      email: 'unknown@foodie.com',
      password: 'Password123',
    });
    expect(adminResult.success).toBe(false);
    if (!adminResult.success) {
      expect(adminResult.error.toLowerCase()).toContain('register first');
    }
  });

  it('rejects login when password or admin name does not match', () => {
    const wrongCustPwd = authenticateAccount(sampleAccounts, {
      role: 'customer',
      fullName: 'Aarav Sharma',
      password: 'WrongPassword',
    });
    expect(wrongCustPwd.success).toBe(false);
    if (!wrongCustPwd.success) {
      expect(wrongCustPwd.error.toLowerCase()).toContain('incorrect password');
    }

    const wrongAdminName = authenticateAccount(sampleAccounts, {
      role: 'admin',
      fullName: 'Someone Else',
      email: 'admin@foodie.com',
      password: 'Admin@123',
    });
    expect(wrongAdminName.success).toBe(false);
    if (!wrongAdminName.success) {
      expect(wrongAdminName.error.toLowerCase()).toContain('does not match');
    }

    const wrongAdminPwd = authenticateAccount(sampleAccounts, {
      role: 'admin',
      fullName: 'Priya Nair',
      email: 'admin@foodie.com',
      password: 'WrongPassword',
    });
    expect(wrongAdminPwd.success).toBe(false);
  });

  it('allows registered customer and admin accounts with matching credentials', () => {
    const custOk = authenticateAccount(sampleAccounts, {
      role: 'customer',
      fullName: '  aarav sharma ',
      password: 'Customer@123',
    });
    expect(custOk.success).toBe(true);
    if (custOk.success) {
      expect(custOk.user.id).toBe('cust-1');
    }

    const adminOk = authenticateAccount(sampleAccounts, {
      role: 'admin',
      fullName: 'PRIYA NAIR',
      email: ' ADMIN@FOODIE.COM ',
      password: 'Admin@123',
    });
    expect(adminOk.success).toBe(true);
    if (adminOk.success) {
      expect(adminOk.user.id).toBe('admin-1');
      expect(adminOk.user.role).toBe('admin');
    }
  });
});
