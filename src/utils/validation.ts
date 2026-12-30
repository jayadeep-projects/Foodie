export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_PATTERN = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;
export const PIN_PATTERN = /^\d{6}$/;
export const UPI_PATTERN = /^[\w.-]{2,}@[\w.-]{2,}$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim());
}

export function isValidIndianPhone(phone: string): boolean {
  return PHONE_PATTERN.test(phone.replace(/\s+/g, ''));
}

export function isValidPinCode(pin: string): boolean {
  return PIN_PATTERN.test(pin.trim());
}

export function isValidUpiId(upi: string): boolean {
  return UPI_PATTERN.test(upi.trim());
}

export function isStrongPassword(password: string): boolean {
  return password.length >= 8 && /[A-Z]/.test(password) && /\d/.test(password);
}
