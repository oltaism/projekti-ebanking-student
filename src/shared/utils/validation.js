// Form validation helpers. Each function returns a translation key for the
// error message, or an empty string when the value is valid.

import { parseAmountToCents } from './money.js';

export function validateRequired(value) {
  return String(value ?? '').trim() === '' ? 'errors.required' : '';
}

/** Validates a transfer/payment amount against the available balance. */
export function validateAmount(text, availableCents) {
  if (String(text ?? '').trim() === '') return 'errors.required';
  const cents = parseAmountToCents(text);
  if (Number.isNaN(cents)) return 'errors.amountInvalid';
  if (cents <= 0) return 'errors.amountPositive';
  if (availableCents !== undefined && cents > availableCents) return 'errors.insufficientFunds';
  return '';
}

/**
 * Validates a fictional account identifier: two letters + 14 to 30 letters/digits.
 * Example: XK05 1234 5678 9012 3456
 */
export function validateIban(value) {
  const clean = String(value ?? '').replace(/\s/g, '').toUpperCase();
  if (clean === '') return 'errors.required';
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{12,30}$/.test(clean)) return 'errors.ibanInvalid';
  return '';
}

export function validateEmail(value) {
  if (String(value ?? '').trim() === '') return 'errors.required';
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? '' : 'errors.emailInvalid';
}

export function validatePhone(value) {
  if (String(value ?? '').trim() === '') return 'errors.required';
  return /^\+?[\d\s-]{8,16}$/.test(value) ? '' : 'errors.phoneInvalid';
}

/** Returns true when an errors object contains no error messages. */
export function isValid(errors) {
  return Object.values(errors).every((message) => !message);
}
