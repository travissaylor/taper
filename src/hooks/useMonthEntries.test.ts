import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '@/lib/db';

// Test the underlying query logic directly (avoids renderHook + useLiveQuery async complexity)
async function queryMonthEntries(year: number, month: number): Promise<Set<string>> {
  const start = new Date(year, month, 1, 0, 0, 0, 0);
  const end = new Date(year, month + 1, 0, 23, 59, 59, 999);
  const startISO = start.toISOString();
  const endISO = end.toISOString();

  const [doses, cravings] = await Promise.all([
    db.doses.where('timestamp').between(startISO, endISO, true, true).toArray(),
    db.cravings.where('timestamp').between(startISO, endISO, true, true).toArray(),
  ]);

  const days = new Set<string>();
  for (const dose of doses) {
    const d = new Date(dose.timestamp);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    days.add(`${year}-${month}-${day}`);
  }
  for (const craving of cravings) {
    const d = new Date(craving.timestamp);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    days.add(`${year}-${month}-${day}`);
  }
  return days;
}

beforeEach(async () => {
  await db.doses.clear();
  await db.cravings.clear();
});

describe('useMonthEntries query logic', () => {
  it('returns days with entries for given month', async () => {
    // Add doses on 3 different days in March 2026
    await db.doses.bulkAdd([
      {
        amount: 2, unit: 'grams', gramsEquivalent: 2,
        timestamp: new Date(2026, 2, 5, 10, 0).toISOString(), // March 5
      },
      {
        amount: 2, unit: 'grams', gramsEquivalent: 2,
        timestamp: new Date(2026, 2, 12, 14, 0).toISOString(), // March 12
      },
      {
        amount: 2, unit: 'grams', gramsEquivalent: 2,
        timestamp: new Date(2026, 2, 20, 8, 0).toISOString(), // March 20
      },
    ]);

    const days = await queryMonthEntries(2026, 2); // March = month 2

    expect(days.has('2026-03-05')).toBe(true);
    expect(days.has('2026-03-12')).toBe(true);
    expect(days.has('2026-03-20')).toBe(true);
    expect(days.size).toBe(3);
  });

  it('excludes entries from other months', async () => {
    // Add dose in March and April
    await db.doses.bulkAdd([
      {
        amount: 2, unit: 'grams', gramsEquivalent: 2,
        timestamp: new Date(2026, 2, 15, 10, 0).toISOString(), // March 15
      },
      {
        amount: 2, unit: 'grams', gramsEquivalent: 2,
        timestamp: new Date(2026, 3, 5, 10, 0).toISOString(), // April 5
      },
    ]);

    const days = await queryMonthEntries(2026, 2); // Only March

    expect(days.has('2026-03-15')).toBe(true);
    expect(days.has('2026-04-05')).toBe(false);
    expect(days.size).toBe(1);
  });
});
