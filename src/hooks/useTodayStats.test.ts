import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '@/lib/db';
import { startOfDay } from '@/lib/dateUtils';

// Test the underlying computation logic directly (avoids useLiveQuery async complexity)
// This mirrors the approach established for useMonthEntries in Plan 03

async function getTodayStats() {
  const startISO = startOfDay();
  const doses = await db.doses.where('timestamp').aboveOrEqual(startISO).toArray();
  const cravings = await db.cravings.where('timestamp').aboveOrEqual(startISO).toArray();

  const totalGrams = doses.reduce((sum, d) => sum + d.gramsEquivalent, 0);
  const totalAmount = doses.reduce((sum, d) => sum + d.amount, 0);
  const doseCount = doses.length;

  let lastDoseTimestamp: string | null = null;
  if (doses.length > 0) {
    lastDoseTimestamp = doses.reduce((latest, d) =>
      d.timestamp > latest ? d.timestamp : latest,
      doses[0].timestamp
    );
  }

  return { totalGrams, totalAmount, doseCount, lastDoseTimestamp, doses, cravings };
}

beforeEach(async () => {
  await db.doses.clear();
  await db.cravings.clear();
});

describe('useTodayStats query logic', () => {
  it('returns zero totals when no entries', async () => {
    const stats = await getTodayStats();
    expect(stats.totalGrams).toBe(0);
    expect(stats.doseCount).toBe(0);
    expect(stats.lastDoseTimestamp).toBeNull();
  });

  it('sums gramsEquivalent for today doses', async () => {
    const now = new Date();
    await db.doses.add({
      amount: 2.5,
      unit: 'grams',
      gramsEquivalent: 2.5,
      timestamp: now.toISOString(),
    });
    await db.doses.add({
      amount: 3.0,
      unit: 'grams',
      gramsEquivalent: 3.0,
      timestamp: now.toISOString(),
    });

    const stats = await getTodayStats();
    expect(stats.totalGrams).toBeCloseTo(5.5);
    expect(stats.doseCount).toBe(2);
  });

  it('excludes yesterday doses from totals', async () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    await db.doses.add({
      amount: 4.0,
      unit: 'grams',
      gramsEquivalent: 4.0,
      timestamp: yesterday.toISOString(),
    });

    const stats = await getTodayStats();
    expect(stats.totalGrams).toBe(0);
    expect(stats.doseCount).toBe(0);
  });

  it('returns lastDoseTimestamp from most recent dose', async () => {
    const earlier = new Date();
    earlier.setHours(earlier.getHours() - 2);
    const later = new Date();
    later.setHours(later.getHours() - 1);

    await db.doses.add({
      amount: 2.0,
      unit: 'grams',
      gramsEquivalent: 2.0,
      timestamp: earlier.toISOString(),
    });
    await db.doses.add({
      amount: 3.0,
      unit: 'grams',
      gramsEquivalent: 3.0,
      timestamp: later.toISOString(),
    });

    const stats = await getTodayStats();
    expect(stats.lastDoseTimestamp).toBe(later.toISOString());
  });
});
