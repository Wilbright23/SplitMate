const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(email) {
  return EMAIL_REGEX.test(String(email || '').trim());
}

export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

export function validatePassword(password) {
  const value = String(password || '');
  if (!value) return 'Password is required.';
  if (value.length < 6) return 'Password must be at least 6 characters long.';
  return '';
}

export function validateEmail(email) {
  const value = String(email || '').trim();
  if (!value) return 'Email address is required.';
  if (!isValidEmail(value)) return 'Please enter a valid email address.';
  return '';
}

export function validateName(name, label = 'Name') {
  const value = String(name || '').trim();
  if (!value) return `${label} is required.`;
  if (value.length < 2) return `${label} must be at least 2 characters long.`;
  return '';
}

export function generateId(prefix = 'id') {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
