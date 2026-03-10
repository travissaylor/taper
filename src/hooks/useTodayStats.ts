import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { startOfDay } from '@/lib/dateUtils';
import type { Dose, Craving } from '@/lib/db';

export interface TodayStats {
  totalGrams: number;
  totalAmount: number;
  doseCount: number;
  lastDoseTimestamp: string | null;
  doses: Dose[];
  cravings: Craving[];
  isLoading: boolean;
}

export function useTodayStats(): TodayStats | undefined {
  // Stable for the entire day — memoized so it doesn't change on re-renders
  const startISO = useMemo(() => startOfDay(), []);

  const doses = useLiveQuery(
    () => db.doses.where('timestamp').aboveOrEqual(startISO).toArray(),
    [startISO]
  );

  const cravings = useLiveQuery(
    () => db.cravings.where('timestamp').aboveOrEqual(startISO).toArray(),
    [startISO]
  );

  if (doses === undefined || cravings === undefined) {
    return undefined;
  }

  const totalGrams = doses.reduce((sum, d) => sum + d.gramsEquivalent, 0);
  const totalAmount = doses.reduce((sum, d) => sum + d.amount, 0);
  const doseCount = doses.length;

  // Most recent dose timestamp (doses may be in any order)
  let lastDoseTimestamp: string | null = null;
  if (doses.length > 0) {
    lastDoseTimestamp = doses.reduce((latest, d) =>
      d.timestamp > latest ? d.timestamp : latest,
      doses[0].timestamp
    );
  }

  return {
    totalGrams,
    totalAmount,
    doseCount,
    lastDoseTimestamp,
    doses,
    cravings,
    isLoading: false,
  };
}
