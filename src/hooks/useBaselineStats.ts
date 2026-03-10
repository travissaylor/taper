'use client';

import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import type { Dose } from '@/lib/db';

export interface BaselineStats {
  dayCount: number;
  avgDailyGrams: number;
  isReady: boolean;
  doses: Dose[];
}

export function useBaselineStats(): BaselineStats | undefined {
  // Stable for the session — stale-across-midnight tradeoff is acceptable per research
  const sevenDaysAgoISO = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d.toISOString();
  }, []);

  const doses = useLiveQuery(
    () => db.doses.where('timestamp').aboveOrEqual(sevenDaysAgoISO).toArray(),
    [sevenDaysAgoISO]
  );

  if (doses === undefined) {
    return undefined;
  }

  // Group doses by YYYY-MM-DD and sum gramsEquivalent per day
  const byDay: Record<string, number> = {};
  for (const dose of doses) {
    const day = dose.timestamp.slice(0, 10);
    byDay[day] = (byDay[day] ?? 0) + dose.gramsEquivalent;
  }

  const dayCount = Object.keys(byDay).length;
  const totalGrams = Object.values(byDay).reduce((sum, g) => sum + g, 0);
  const avgDailyGrams = dayCount > 0 ? Math.round((totalGrams / dayCount) * 10) / 10 : 0;

  return {
    dayCount,
    avgDailyGrams,
    isReady: dayCount >= 5,
    doses,
  };
}
