export function toZurichString(isoUtc: string): string {
  return new Date(isoUtc).toLocaleString('en-CH', {
    timeZone: 'Europe/Zurich',
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function formatDuration(raw: string | null): string {
  if (!raw) return '—';
  const [h, m] = raw.split(':').map(Number);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}
