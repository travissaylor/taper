import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '@/lib/db';
import { getDailyGrams } from './useProgressData';

function makeTimestamp(daysAgo: number, hour = 12): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

function makeDay(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

beforeEach(async () => {
  await db.doses.clear();
});

describe('getDailyGrams', () => {
  it('returns a sum for a day with 3 doses', async () => {
    await db.doses.add({ amount: 3.0, unit: 'grams', gramsEquivalent: 3.0, timestamp: makeTimestamp(1, 8) });
    await db.doses.add({ amount: 2.0, unit: 'grams', gramsEquivalent: 2.0, timestamp: makeTimestamp(1, 12) });
    await db.doses.add({ amount: 1.0, unit: 'grams', gramsEquivalent: 1.0, timestamp: makeTimestamp(1, 16) });

    const result = await getDailyGrams(14);
    const day1 = result.find(d => d.date === makeDay(1));
    expect(day1).toBeDefined();
    expect(day1!.grams).toBe(6.0);
  });

  it('zero-fills missing days within the window', async () => {
    // Only add doses for 2 specific days; rest should be 0
    await db.doses.add({ amount: 4.0, unit: 'grams', gramsEquivalent: 4.0, timestamp: makeTimestamp(0) });
    await db.doses.add({ amount: 4.0, unit: 'grams', gramsEquivalent: 4.0, timestamp: makeTimestamp(6) });

    const result = await getDailyGrams(7);
    expect(result).toHaveLength(7);
    const zeroDays = result.filter(d => d.grams === 0);
    expect(zeroDays).toHaveLength(5);
  });

  it('returns results sorted ascending by date', async () => {
    await db.doses.add({ amount: 2.0, unit: 'grams', gramsEquivalent: 2.0, timestamp: makeTimestamp(3) });
    await db.doses.add({ amount: 3.0, unit: 'grams', gramsEquivalent: 3.0, timestamp: makeTimestamp(1) });

    const result = await getDailyGrams(7);
    for (let i = 1; i < result.length; i++) {
      expect(result[i].date >= result[i - 1].date).toBe(true);
    }
  });

  it('excludes doses older than the cutoff', async () => {
    // dose from 15 days ago should be excluded when daysBack=7
    await db.doses.add({ amount: 10.0, unit: 'grams', gramsEquivalent: 10.0, timestamp: makeTimestamp(15) });
    // recent dose should be included
    await db.doses.add({ amount: 3.0, unit: 'grams', gramsEquivalent: 3.0, timestamp: makeTimestamp(1) });

    const result = await getDailyGrams(7);
    const totalGrams = result.reduce((sum, d) => sum + d.grams, 0);
    expect(totalGrams).toBe(3.0);
  });

  it('returns 7 days of results when called with daysBack=7', async () => {
    const result = await getDailyGrams(7);
    expect(result).toHaveLength(7);
  });
});
