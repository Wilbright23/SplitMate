// Currency helpers using integer cents internally to avoid floating-point errors.

export const CURRENCIES = {
  USD: { code: 'USD', symbol: '$', label: 'US Dollar ($)' },
  EUR: { code: 'EUR', symbol: '€', label: 'Euro (€)' },
  GBP: { code: 'GBP', symbol: '£', label: 'British Pound (£)' },
  INR: { code: 'INR', symbol: '₹', label: 'Indian Rupee (₹)' },
  CAD: { code: 'CAD', symbol: 'CA$', label: 'Canadian Dollar (CA$)' },
};

export function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function toCents(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return 0;
  return Math.round((num + Number.EPSILON) * 100);
}

export function fromCents(cents) {
  return Math.round(Number(cents) || 0) / 100;
}

export function getCurrencySymbol(currencyCode = 'USD') {
  return CURRENCIES[currencyCode]?.symbol || '$';
}

export function formatMoney(amount, currencyCode = 'USD', { showSign = false } = {}) {
  const num = round2(amount);
  const abs = Math.abs(num);
  const symbol = getCurrencySymbol(currencyCode);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  if (num < 0) return `-${symbol}${formatted}`;
  if (showSign && num > 0) return `+${symbol}${formatted}`;
  return `${symbol}${formatted}`;
}
