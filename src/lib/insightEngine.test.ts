import { describe, it, expect } from 'vitest';
import { computeResistanceStats, computeInsights } from './insightEngine';
import type { DailyGrams } from '@/hooks/useProgressData';
import type { DayFirstDose } from '@/hooks/useFirstDoseDelay';

// Helpers to build test data
function buildDailyGrams(gramsPerDay: number[]): DailyGrams[] {
  // gramsPerDay[0] is oldest, last is today
  const today = new Date();
  return gramsPerDay.map((grams, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (gramsPerDay.length - 1 - i));
    return { date: d.toISOString().slice(0, 10), grams };
  });
}

function buildFirstDoses(hoursPerDay: number[]): DayFirstDose[] {
  const today = new Date();
  return hoursPerDay.map((hour, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (hoursPerDay.length - 1 - i));
    return { date: d.toISOString().slice(0, 10), hour };
  });
}

describe('computeResistanceStats', () => {
  it('returns rate 0 with "Start logging" framing when both are 0', () => {
    const stats = computeResistanceStats(0, 0);
    expect(stats.resistanceRate).toBe(0);
    expect(stats.framing).toMatch(/start logging/i);
  });

  it('returns correct rate (5/8 = 0.625) with "resisted" framing for high rate', () => {
    const stats = computeResistanceStats(5, 3);
    expect(stats.resistanceRate).toBeCloseTo(5 / 8);
    expect(stats.framing).toMatch(/resisted/i);
    expect(stats.framing).toMatch(/63/);
  });

  it('returns correct rate (1/11) with positive framing for low rate', () => {
    const stats = computeResistanceStats(1, 10);
    expect(stats.resistanceRate).toBeCloseTo(1 / 11);
    // low rate - should still use positive framing
    expect(stats.framing).toMatch(/logged 1 craving/i);
  });

  it('exposes cravingsLogged and dosesLogged', () => {
    const stats = computeResistanceStats(5, 3);
    expect(stats.cravingsLogged).toBe(5);
    expect(stats.dosesLogged).toBe(3);
  });

  it('never uses negative language in framing', () => {
    const negativeWords = ['fail', 'bad', 'worse', 'miss'];
    for (const [cravings, doses] of [[0, 0], [5, 3], [1, 10], [3, 3]] as [number, number][]) {
      const stats = computeResistanceStats(cravings, doses);
      for (const word of negativeWords) {
        expect(stats.framing.toLowerCase()).not.toContain(word);
      }
    }
  });
});

describe('computeInsights', () => {
  it('returns [] when fewer than 7 days of data', () => {
    const shortData = buildDailyGrams([4, 4, 4, 4, 4]); // 5 days
    const result = computeInsights(shortData, [], 0, 0);
    expect(result).toHaveLength(0);
  });

  it('returns [] for exactly 6 days of data', () => {
    const sixDays = buildDailyGrams([4, 4, 4, 4, 4, 4]);
    const result = computeInsights(sixDays, [], 0, 0);
    expect(result).toHaveLength(0);
  });

  it('includes week_reduction insight when this week avg < last week avg', () => {
    // 14 days: first 7 days at 5g, last 7 days at 3g (decrease)
    const data = buildDailyGrams([5, 5, 5, 5, 5, 5, 5, 3, 3, 3, 3, 3, 3, 3]);
    const result = computeInsights(data, [], 0, 0);
    const reduction = result.find(i => i.id === 'week_reduction');
    expect(reduction).toBeDefined();
  });

  it('always includes lightest_day insight with 14 days of data', () => {
    const data = buildDailyGrams([5, 3, 4, 6, 5, 4, 5, 4, 3, 5, 4, 6, 5, 4]);
    const result = computeInsights(data, [], 0, 0);
    const lightest = result.find(i => i.id === 'lightest_day');
    expect(lightest).toBeDefined();
  });

  it('includes delay_improvement when recent avg hour > prev avg hour', () => {
    // First 7 days: dose at hour 8; last 7 days: dose at hour 11
    const dailyGrams = buildDailyGrams([4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4]);
    const firstDoses = buildFirstDoses([8, 8, 8, 8, 8, 8, 8, 11, 11, 11, 11, 11, 11, 11]);
    const result = computeInsights(dailyGrams, firstDoses, 0, 0);
    const delay = result.find(i => i.id === 'delay_improvement');
    expect(delay).toBeDefined();
  });

  it('insight headlines never use negative language', () => {
    const negativeWords = ['fail', 'bad', 'worse', 'miss'];
    const data = buildDailyGrams([5, 5, 5, 5, 5, 5, 5, 3, 3, 3, 3, 3, 3, 3]);
    const firstDoses = buildFirstDoses([8, 8, 8, 8, 8, 8, 8, 11, 11, 11, 11, 11, 11, 11]);
    const result = computeInsights(data, firstDoses, 5, 10);
    for (const insight of result) {
      for (const word of negativeWords) {
        expect(insight.headline.toLowerCase()).not.toContain(word);
        expect(insight.detail.toLowerCase()).not.toContain(word);
      }
    }
  });

  it('has headline and detail strings in each insight', () => {
    const data = buildDailyGrams([5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5]);
    const result = computeInsights(data, [], 0, 0);
    for (const insight of result) {
      expect(typeof insight.headline).toBe('string');
      expect(insight.headline.length).toBeGreaterThan(0);
      expect(typeof insight.detail).toBe('string');
      expect(insight.detail.length).toBeGreaterThan(0);
    }
  });
});
