import { isNonEmptyString, requireObjectBody, validator } from '../../lib/validation.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CODE = /^\d{6}$/;

// Passwords people pick first, refused even when they happen to meet the character rules.
const COMMON = new Set([
  'password1!',
  'password123!',
  'p@ssw0rd123',
  'qwerty123!',
  'welcome123!',
  'letmein123!',
  'iloveyou1!',
  'admin12345!',
  'abc12345678!',
  'changeme123!',
]);

// The rules a new password must meet. The sign-up form mirrors these in
// frontend/src/features/auth/passwordRules.js; keep the two in step.
export function passwordProblem(password, email = '') {
  if (typeof password !== 'string' || password.length < 10) return 'Use at least 10 characters';
  if (password.length > 128) return 'Use 128 characters or fewer';
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password)) {
    return 'Mix upper and lower case letters';
  }
  if (!/\d/.test(password)) return 'Add a number';
  if (!/[^A-Za-z0-9]/.test(password)) return 'Add a symbol, like ! or #';
  if (COMMON.has(password.toLowerCase())) return 'That password is too common';
  const name = typeof email === 'string' ? email.split('@')[0].toLowerCase() : '';
  if (name.length >= 3 && password.toLowerCase().includes(name)) {
    return 'Keep your email out of your password';
  }
  return null;
}

export const isEmail = (value) =>
  typeof value === 'string' && value.length <= 254 && EMAIL.test(value.trim());

export function parseRegister(body) {
  const { email, displayName, password } = requireObjectBody(body);
  const v = validator();
  v.check(isNonEmptyString(displayName, 60), 'displayName', 'Enter your name');
  v.check(isEmail(email), 'email', 'Enter a valid email address');
  const problem = passwordProblem(password, email);
  v.check(!problem, 'password', problem);
  v.done();
  return { email: email.trim(), displayName: displayName.trim(), password };
}

export function parseVerify(body) {
  const { email, code } = requireObjectBody(body);
  const v = validator();
  v.check(isEmail(email), 'email', 'Enter a valid email address');
  v.check(typeof code === 'string' && CODE.test(code), 'code', 'Enter the 6-digit code');
  v.done();
  return { email, code };
}

export function parseEmailOnly(body) {
  const { email } = requireObjectBody(body);
  const v = validator();
  v.check(isEmail(email), 'email', 'Enter a valid email address');
  v.done();
  return { email };
}
