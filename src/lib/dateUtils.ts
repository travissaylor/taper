/**
 * Date formatting and helper utilities.
 */

/**
 * Format an ISO timestamp as a relative time string.
 * Examples: "0m ago", "5m ago", "1h ago", "3h ago", "1d ago"
 */
export function formatRelativeTime(isoTimestamp: string): string {
  const diffMs = Date.now() - new Date(isoTimestamp).getTime();
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays >= 1) return `${diffDays}d ago`;
  if (diffHours >= 1) return `${diffHours}h ago`;
  return `${diffMinutes}m ago`;
}

/**
 * Returns an ISO string for midnight (start) of the given date (local time).
 * Defaults to today if no date provided.
 */
export function startOfDay(date?: Date): string {
  const d = date ? new Date(date) : new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

/**
 * Returns a "YYYY-MM-DD" string for use in URL segments.
 * Uses local date components.
 */
export function formatDateSegment(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
