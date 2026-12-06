/**
 * Format a number as Ethiopian Birr currency
 */
export function formatCurrency(amount, currency = 'ETB') {
  if (amount === undefined || amount === null) return `${currency} 0.00`;
  return `${currency} ${Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Format a date as "Jan 1, 2024"
 */
export function formatDate(date) {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Format a date + time as "Jan 1, 2024, 02:30 PM"
 */
export function formatDateTime(date) {
  if (!date) return '';
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Format only time as "02:30 PM"
 */
export function formatTime(date) {
  if (!date) return '';
  return new Date(date).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Get initials from a name
 */
export function getInitials(name = '') {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Truncate a string to a given length
 */
export function truncate(str, n = 50) {
  if (!str) return '';
  return str.length > n ? str.slice(0, n) + '...' : str;
}

/**
 * Convert snake_case or underscore status to Title Case
 */
export function statusLabel(status) {
  return status
    ?.replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase()) || '';
}

/**
 * Get relative time ("2m ago", "1h ago")
 */
export function timeAgo(date) {
  if (!date) return '';
  const seconds = Math.floor((Date.now() - new Date(date)) / 1000);
  if (seconds < 60)  return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return formatDate(date);
}

/**
 * Build an image URL — handles relative /uploads/ paths and full URLs
 */
export function imgUrl(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return path; // Vite proxy handles /uploads/*
}
