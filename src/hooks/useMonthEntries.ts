import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { formatDateSegment } from '@/lib/dateUtils';

/**
 * Queries all doses and cravings for a given month.
 * @param year - Full year (e.g. 2026)
 * @param month - 0-indexed month (JS convention: 0 = January)
 * @returns { daysWithEntries: Set<string>, isLoading: boolean }
 *          daysWithEntries contains "YYYY-MM-DD" strings for O(1) dot lookup
 */
export function useMonthEntries(
  year: number,
  month: number
): { daysWithEntries: Set<string>; isLoading: boolean } {
  // Compute ISO bounds outside the useLiveQuery callback (avoids closure pitfall)
  const { startISO, endISO } = useMemo(() => {
    const start = new Date(year, month, 1, 0, 0, 0, 0);
    const end = new Date(year, month + 1, 0, 23, 59, 59, 999); // last day of month
    return {
      startISO: start.toISOString(),
      endISO: end.toISOString(),
    };
  }, [year, month]);

  const result = useLiveQuery(async () => {
    const [doses, cravings] = await Promise.all([
      db.doses.where('timestamp').between(startISO, endISO, true, true).toArray(),
      db.cravings.where('timestamp').between(startISO, endISO, true, true).toArray(),
    ]);

    const days = new Set<string>();
    for (const dose of doses) {
      days.add(formatDateSegment(new Date(dose.timestamp)));
    }
    for (const craving of cravings) {
      days.add(formatDateSegment(new Date(craving.timestamp)));
    }
    return days;
  }, [startISO, endISO]);

  if (result === undefined) {
    return { daysWithEntries: new Set<string>(), isLoading: true };
  }

  return { daysWithEntries: result, isLoading: false };
}
