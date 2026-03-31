export const PAGE_SIZE = 10;

/** Formats a UTC ISO string as a human-readable Zurich local time. */
export function toZurichString(isoUtc: string): string {
  return new Date(isoUtc).toLocaleString('en-CH', {
    timeZone: 'Europe/Zurich',
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

/**
 * Converts a .NET TimeSpan string ("HH:mm:ss.fffffff") to a compact label.
 * e.g. "08:30:00" → "8h 30m"
 */
export function formatDuration(raw: string | null): string {
  if (!raw) return '—';
  const [h, m] = raw.split(':').map(Number);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}
