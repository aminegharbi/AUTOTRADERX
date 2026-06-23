import { formatDistanceToNow, format } from 'date-fns';

export function formatAED(value?: number | null, opts: { compact?: boolean } = {}) {
  if (value == null || isNaN(value)) return '—';
  if (opts.compact && value >= 1000) {
    return new Intl.NumberFormat('en-AE', {
      style: 'currency',
      currency: 'AED',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(value);
  }
  return new Intl.NumberFormat('en-AE', {
    style: 'currency',
    currency: 'AED',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumber(value?: number | null, fractionDigits = 0) {
  if (value == null || isNaN(value)) return '—';
  return new Intl.NumberFormat('en-AE', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

export function formatMileage(km?: number | null) {
  if (km == null) return '—';
  return `${formatNumber(km)} km`;
}

export function formatRelative(date?: string | Date | null) {
  if (!date) return '—';
  try {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
  } catch {
    return '—';
  }
}

export function formatDate(date?: string | Date | null, pattern = 'dd MMM yyyy') {
  if (!date) return '—';
  try { return format(new Date(date), pattern); } catch { return '—'; }
}

export function initials(name?: string) {
  if (!name) return '?';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(p => p[0]?.toUpperCase())
    .join('');
}

export function truncate(text: string, length = 80) {
  if (!text) return '';
  return text.length > length ? `${text.slice(0, length - 1)}…` : text;
}
