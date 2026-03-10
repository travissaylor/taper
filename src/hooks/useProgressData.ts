'use client';

import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';

export interface DailyGrams {
  date: string; // YYYY-MM-DD
  grams: number;
}

export async function getDailyGrams(daysBack: number): Promise<DailyGrams[]> {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - daysBack);
  cutoff.setHours(0, 0, 0, 0);
  const cutoffISO = cutoff.toISOString();

  const doses = await db.doses.where('timestamp').aboveOrEqual(cutoffISO).toArray();

  // Group by YYYY-MM-DD and sum gramsEquivalent
  const byDay: Record<string, number> = {};
  for (const dose of doses) {
    const day = dose.timestamp.slice(0, 10);
    byDay[day] = (byDay[day] ?? 0) + dose.gramsEquivalent;
  }

  // Zero-fill all days in the window
  const result: DailyGrams[] = [];
  for (let i = daysBack - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    result.push({ date: dateStr, grams: byDay[dateStr] ?? 0 });
  }

  // Already sorted ascending (i = daysBack-1 down to 0 = oldest to newest)
  return result;
}

export function useProgressData(daysBack = 14): DailyGrams[] | undefined {
  const cutoffISO = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - daysBack);
    d.setHours(0, 0, 0, 0);
    return d.toISOString();
  }, [daysBack]);

  return useLiveQuery(
    () => getDailyGrams(daysBack),
    [cutoffISO]
  );
}
