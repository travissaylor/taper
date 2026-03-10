import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '@/lib/db';
import { getFirstDoseByDay } from './useFirstDoseDelay';

function makeTimestamp(daysAgo: number, hour: number, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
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

describe('getFirstDoseByDay', () => {
  it('returns the earlier hour when 2 doses are on the same day', async () => {
    await db.doses.add({ amount: 2.0, unit: 'grams', gramsEquivalent: 2.0, timestamp: makeTimestamp(1, 10) });
    await db.doses.add({ amount: 2.0, unit: 'grams', gramsEquivalent: 2.0, timestamp: makeTimestamp(1, 14) });

    const result = await getFirstDoseByDay(14);
    const day1 = result.find(d => d.date === makeDay(1));
    expect(day1).toBeDefined();
    expect(day1!.hour).toBe(10);
  });

  it('returns local hours (getHours not getUTCHours)', async () => {
    // We set a specific local hour and verify it's returned as local hour
    const localHour = 9;
    await db.doses.add({ amount: 3.0, unit: 'grams', gramsEquivalent: 3.0, timestamp: makeTimestamp(0, localHour) });

    const result = await getFirstDoseByDay(7);
    const today = result.find(d => d.date === makeDay(0));
    expect(today).toBeDefined();
    // The timestamp is created with local hour=9, so local getHours() should equal 9
    expect(today!.hour).toBe(localHour);
  });

  it('returns results sorted ascending by date', async () => {
    await db.doses.add({ amount: 2.0, unit: 'grams', gramsEquivalent: 2.0, timestamp: makeTimestamp(3, 8) });
    await db.doses.add({ amount: 2.0, unit: 'grams', gramsEquivalent: 2.0, timestamp: makeTimestamp(1, 9) });

    const result = await getFirstDoseByDay(7);
    for (let i = 1; i < result.length; i++) {
      expect(result[i].date >= result[i - 1].date).toBe(true);
    }
  });

  it('does not include entries for days with no doses (no zero-fill)', async () => {
    // Only add doses for days 0 and 2; day 1 should have no entry
    await db.doses.add({ amount: 2.0, unit: 'grams', gramsEquivalent: 2.0, timestamp: makeTimestamp(0, 10) });
    await db.doses.add({ amount: 2.0, unit: 'grams', gramsEquivalent: 2.0, timestamp: makeTimestamp(2, 10) });

    const result = await getFirstDoseByDay(7);
    // Only days with doses should appear
    expect(result).toHaveLength(2);
    const day1 = result.find(d => d.date === makeDay(1));
    expect(day1).toBeUndefined();
  });

  it('returns empty array when no doses in window', async () => {
    const result = await getFirstDoseByDay(7);
    expect(result).toHaveLength(0);
  });
});
