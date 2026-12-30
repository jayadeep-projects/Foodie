import { describe, expect, it } from 'vitest';
import {
  isStrongPassword,
  isValidEmail,
  isValidIndianPhone,
  isValidPinCode,
  isValidUpiId,
} from '../utils/validation';

describe('Form Validation Helpers', () => {
  it('validates email addresses accurately', () => {
    expect(isValidEmail('user@example.com')).toBe(true);
    expect(isValidEmail('name.tag@foodie.co.in')).toBe(true);
    expect(isValidEmail('invalid-email')).toBe(false);
    expect(isValidEmail('missing@domain')).toBe(false);
  });

  it('validates 10-digit Indian mobile numbers', () => {
    expect(isValidIndianPhone('9876543210')).toBe(true);
    expect(isValidIndianPhone('+91 9876543210')).toBe(true);
    expect(isValidIndianPhone('1234567890')).toBe(false);
    expect(isValidIndianPhone('98765')).toBe(false);
  });

  it('validates 6-digit PIN codes', () => {
    expect(isValidPinCode('560038')).toBe(true);
    expect(isValidPinCode('56003')).toBe(false);
    expect(isValidPinCode('56003A')).toBe(false);
  });

  it('validates UPI IDs', () => {
    expect(isValidUpiId('aarav@okaxis')).toBe(true);
    expect(isValidUpiId('user.name@ybl')).toBe(true);
    expect(isValidUpiId('not-a-upi')).toBe(false);
  });

  it('enforces strong password rules (8+ chars, uppercase, number)', () => {
    expect(isStrongPassword('Foodie2026')).toBe(true);
    expect(isStrongPassword('foodie2026')).toBe(false);
    expect(isStrongPassword('Foodie')).toBe(false);
    expect(isStrongPassword('FOODIEONLY')).toBe(false);
  });
});
