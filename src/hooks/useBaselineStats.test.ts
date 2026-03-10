import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '@/lib/db';

// Test the query logic directly (same pattern as useTodayStats tests — avoids useLiveQuery async complexity)
async function getBaselineStats() {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const sevenDaysAgoISO = sevenDaysAgo.toISOString();

  const doses = await db.doses.where('timestamp').aboveOrEqual(sevenDaysAgoISO).toArray();

  // Group by YYYY-MM-DD and sum gramsEquivalent per day
  const byDay: Record<string, number> = {};
  for (const dose of doses) {
    const day = dose.timestamp.slice(0, 10);
    byDay[day] = (byDay[day] ?? 0) + dose.gramsEquivalent;
  }

  const dayCount = Object.keys(byDay).length;
  const totalGrams = Object.values(byDay).reduce((sum, g) => sum + g, 0);
  const avgDailyGrams = dayCount > 0 ? Math.round((totalGrams / dayCount) * 10) / 10 : 0;

  return { dayCount, avgDailyGrams, isReady: dayCount >= 5, doses };
}

function makeTimestamp(daysAgo: number, hour = 12): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

beforeEach(async () => {
  await db.doses.clear();
});

describe('useBaselineStats query logic', () => {
  it('returns dayCount: 0 and isReady: false for empty database', async () => {
    const stats = await getBaselineStats();
    expect(stats.dayCount).toBe(0);
    expect(stats.avgDailyGrams).toBe(0);
    expect(stats.isReady).toBe(false);
  });

  it('counts doses across 5 distinct days and marks isReady: true', async () => {
    // Add one dose per day for 5 days
    for (let i = 0; i < 5; i++) {
      await db.doses.add({
        amount: 4.0,
        unit: 'grams',
        gramsEquivalent: 4.0,
        timestamp: makeTimestamp(i),
      });
    }

    const stats = await getBaselineStats();
    expect(stats.dayCount).toBe(5);
    expect(stats.avgDailyGrams).toBe(4.0);
    expect(stats.isReady).toBe(true);
  });

  it('computes correct average when doses per day vary', async () => {
    // Day 0: 3g + 3g = 6g
    await db.doses.add({ amount: 3.0, unit: 'grams', gramsEquivalent: 3.0, timestamp: makeTimestamp(0, 9) });
    await db.doses.add({ amount: 3.0, unit: 'grams', gramsEquivalent: 3.0, timestamp: makeTimestamp(0, 15) });
    // Day 1: 4g
    await db.doses.add({ amount: 4.0, unit: 'grams', gramsEquivalent: 4.0, timestamp: makeTimestamp(1, 12) });
    // Day 2: 5g
    await db.doses.add({ amount: 5.0, unit: 'grams', gramsEquivalent: 5.0, timestamp: makeTimestamp(2, 12) });
    // Day 3: 4g
    await db.doses.add({ amount: 4.0, unit: 'grams', gramsEquivalent: 4.0, timestamp: makeTimestamp(3, 12) });
    // Day 4: 5g
    await db.doses.add({ amount: 5.0, unit: 'grams', gramsEquivalent: 5.0, timestamp: makeTimestamp(4, 12) });
    // Total: 6+4+5+4+5 = 24g across 5 days => avg 4.8
    const stats = await getBaselineStats();
    expect(stats.dayCount).toBe(5);
    expect(stats.avgDailyGrams).toBe(4.8);
    expect(stats.isReady).toBe(true);
  });

  it('marks isReady: false when dayCount < 5', async () => {
    for (let i = 0; i < 3; i++) {
      await db.doses.add({
        amount: 5.0,
        unit: 'grams',
        gramsEquivalent: 5.0,
        timestamp: makeTimestamp(i),
      });
    }

    const stats = await getBaselineStats();
    expect(stats.dayCount).toBe(3);
    expect(stats.isReady).toBe(false);
  });

  it('excludes doses older than 7 days', async () => {
    // Dose from 8 days ago should be excluded
    await db.doses.add({
      amount: 5.0,
      unit: 'grams',
      gramsEquivalent: 5.0,
      timestamp: makeTimestamp(8),
    });
    // Recent dose should be included
    await db.doses.add({
      amount: 3.0,
      unit: 'grams',
      gramsEquivalent: 3.0,
      timestamp: makeTimestamp(1),
    });

    const stats = await getBaselineStats();
    expect(stats.dayCount).toBe(1);
    expect(stats.avgDailyGrams).toBe(3.0);
  });
});
