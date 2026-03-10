'use client';

import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';

export interface DayFirstDose {
  date: string; // YYYY-MM-DD
  hour: number; // local hour (0–23)
}

export async function getFirstDoseByDay(daysBack: number): Promise<DayFirstDose[]> {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - daysBack);
  cutoff.setHours(0, 0, 0, 0);
  const cutoffISO = cutoff.toISOString();

  const doses = await db.doses.where('timestamp').aboveOrEqual(cutoffISO).toArray();

  // Track earliest timestamp per day (as ISO string for comparison)
  const earliestByDay: Record<string, string> = {};
  for (const dose of doses) {
    const day = dose.timestamp.slice(0, 10);
    if (!earliestByDay[day] || dose.timestamp < earliestByDay[day]) {
      earliestByDay[day] = dose.timestamp;
    }
  }

  // Convert to local hour using getHours() (NOT getUTCHours)
  const result: DayFirstDose[] = Object.entries(earliestByDay).map(([date, ts]) => ({
    date,
    hour: new Date(ts).getHours(),
  }));

  // Sort ascending by date
  result.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

  return result;
}

export function useFirstDoseDelay(daysBack = 14): DayFirstDose[] | undefined {
  const cutoffISO = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - daysBack);
    d.setHours(0, 0, 0, 0);
    return d.toISOString();
  }, [daysBack]);

  return useLiveQuery(
    () => getFirstDoseByDay(daysBack),
    [cutoffISO]
  );
}
