/**
 * Format a number as Indian Rupees with the Indian numbering system.
 * Examples: 50000 -> ₹50,000 | 125000 -> ₹1,25,000 | 1250000 -> ₹12,50,000
 */
export function formatINR(amount) {
  const value = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

/** Format a plain number using the Indian numbering system (no symbol). */
export function formatINRNumber(amount) {
  const value = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN').format(value);
}

/** Compact INR for chart axes: ₹1.2L, ₹1.2Cr. */
export function formatINRCompact(amount) {
  const value = Number(amount) || 0;
  if (value >= 1_00_00_000) return `₹${(value / 1_00_00_000).toFixed(1)}Cr`;
  if (value >= 1_00_000) return `₹${(value / 1_00_000).toFixed(1)}L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(1)}K`;
  return `₹${value}`;
}

/** Format a date string (YYYY-MM-DD) or Date into DD MMM YYYY. */
export function formatDate(date, opts = {}) {
  if (!date) return '—';
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...opts,
  });
}

/** Format into DD/MM/YYYY. */
export function formatDateShort(date) {
  if (!date) return '—';
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN');
}

/** Today's date as YYYY-MM-DD for <input type="date"> defaults. */
export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

/** Relative days-ago ISO string. */
export function daysAgoISO(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

/** Percentage with one decimal. */
export function formatPercent(value) {
  const v = Number(value) || 0;
  return `${v.toFixed(1)}%`;
}
