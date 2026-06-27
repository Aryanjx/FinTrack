import { format, parseISO, isValid } from 'date-fns';

/**
 * Format a number as currency.
 * @param {number} amount
 * @param {string} currency - ISO 4217 code (default: 'USD')
 */
export const formatCurrency = (amount, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

/**
 * Format a date string or Date object.
 * @param {string|Date} date
 * @param {string} fmt - date-fns format string
 */
export const formatDate = (date, fmt = 'MMM d, yyyy') => {
  try {
    const d = typeof date === 'string' ? parseISO(date) : date;
    return isValid(d) ? format(d, fmt) : 'Invalid Date';
  } catch {
    return 'Invalid Date';
  }
};

/**
 * Return today's date formatted as YYYY-MM-DD for input[type=date].
 */
export const todayISO = () => format(new Date(), 'yyyy-MM-dd');

/**
 * Generate a color palette for charts.
 */
export const CHART_COLORS = [
  '#10b981', // emerald
  '#3b82f6', // blue
  '#f59e0b', // amber
  '#ec4899', // pink
  '#8b5cf6', // violet
  '#06b6d4', // cyan
  '#f97316', // orange
  '#84cc16', // lime
  '#e11d48', // rose
  '#6366f1', // indigo
];

/**
 * Get initials from a username.
 */
export const getInitials = (name = '') =>
  name
    .split(/[\s_]+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');
