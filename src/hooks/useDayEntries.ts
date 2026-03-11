import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Dose, type Craving } from '@/lib/db';

export function useDayEntries(dateStr: string): { doses: Dose[]; cravings: Craving[] } | undefined {
  const { startISO, endISO } = useMemo(() => {
    const [year, month, day] = dateStr.split('-').map(Number);
    const start = new Date(year, month - 1, day, 0, 0, 0, 0);
    const end = new Date(year, month - 1, day, 23, 59, 59, 999);
    return { startISO: start.toISOString(), endISO: end.toISOString() };
  }, [dateStr]);

  return useLiveQuery(async () => {
    const [doses, cravings] = await Promise.all([
      db.doses.where('timestamp').between(startISO, endISO, true, true).toArray(),
      db.cravings.where('timestamp').between(startISO, endISO, true, true).toArray(),
    ]);
    return { doses, cravings };
  }, [startISO, endISO]);
}
