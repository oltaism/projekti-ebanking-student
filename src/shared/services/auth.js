// DEMONSTRATION AUTHENTICATION ONLY.
// Checking credentials in the browser is NOT secure and must never be used for a
// real bank. Real systems authenticate on a server over HTTPS with hashed
// passwords, multi-factor authentication and secure session cookies.

import { STORAGE_KEYS } from './storage.js';

// Demo credentials are shown on both login screens.
export const DEMO_CREDENTIALS = { username: 'demo', password: 'demo1234' };

/**
 * Validates the login form and "logs in" the demo user.
 * Only a non-sensitive session flag is saved – never the password.
 */
export function login(username, password) {
  const errors = {};
  if (!username.trim()) errors.username = 'errors.required';
  if (!password) errors.password = 'errors.required';
  else if (password.length < 6) errors.password = 'errors.passwordShort';
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const isCorrect =
    username.trim().toLowerCase() === DEMO_CREDENTIALS.username && password === DEMO_CREDENTIALS.password;
  if (!isCorrect) return { ok: false, errors: { form: 'errors.loginFailed' } };

  const session = { username: DEMO_CREDENTIALS.username, loggedInAt: new Date().toISOString() };
  localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
  return { ok: true, session };
}

export function logout() {
  localStorage.removeItem(STORAGE_KEYS.session);
}

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.session));
  } catch {
    return null;
  }
}
