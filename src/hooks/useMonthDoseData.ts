import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { formatDateSegment } from '@/lib/dateUtils';

export interface DayDoseData {
  totalGrams: number;
  doseCount: number;
}

/**
 * Returns a map of YYYY-MM-DD -> { totalGrams, doseCount } for all days in the given month.
 * Used for calendar dot coloring based on plan adherence.
 */
export function useMonthDoseData(
  year: number,
  month: number
): { dayData: Map<string, DayDoseData>; isLoading: boolean } {
  const { startISO, endISO } = useMemo(() => {
    const start = new Date(year, month, 1, 0, 0, 0, 0);
    const end = new Date(year, month + 1, 0, 23, 59, 59, 999);
    return {
      startISO: start.toISOString(),
      endISO: end.toISOString(),
    };
  }, [year, month]);

  const result = useLiveQuery(async () => {
    const doses = await db.doses
      .where('timestamp')
      .between(startISO, endISO, true, true)
      .toArray();

    const map = new Map<string, DayDoseData>();
    for (const dose of doses) {
      const dateStr = formatDateSegment(new Date(dose.timestamp));
      const existing = map.get(dateStr);
      if (existing) {
        existing.totalGrams += dose.gramsEquivalent;
        existing.doseCount += 1;
      } else {
        map.set(dateStr, { totalGrams: dose.gramsEquivalent, doseCount: 1 });
      }
    }
    return map;
  }, [startISO, endISO]);

  if (result === undefined) {
    return { dayData: new Map(), isLoading: true };
  }

  return { dayData: result, isLoading: false };
}
