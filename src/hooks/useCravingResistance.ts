'use client';

import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { computeResistanceStats, type ResistanceStats } from '@/lib/insightEngine';

export function useCravingResistance(daysBack = 14): ResistanceStats | undefined {
  const cutoffISO = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - daysBack);
    d.setHours(0, 0, 0, 0);
    return d.toISOString();
  }, [daysBack]);

  return useLiveQuery(async () => {
    const [cravings, doses] = await Promise.all([
      db.cravings.where('timestamp').aboveOrEqual(cutoffISO).count(),
      db.doses.where('timestamp').aboveOrEqual(cutoffISO).count(),
    ]);
    return computeResistanceStats(cravings, doses);
  }, [cutoffISO]);
}
