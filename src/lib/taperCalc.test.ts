import { describe, it, expect } from 'vitest';
import {
  computeDailyTarget,
  computeDaysRemaining,
  buildTaperProjection,
  type TaperPlan,
} from '@/lib/taperCalc';

const basePlan: TaperPlan = {
  taperStartDate: '2026-03-11',
  taperStartGrams: 8,
  weeklyReductionGrams: 0.5,
};

describe('computeDailyTarget', () => {
  it('returns taperStartGrams on the start date (week 0, day 0)', () => {
    expect(computeDailyTarget(basePlan, '2026-03-11')).toBe(8.0);
  });

  it('still returns taperStartGrams on day 6 (still week 0)', () => {
    expect(computeDailyTarget(basePlan, '2026-03-17')).toBe(8.0);
  });

  it('drops by weeklyReductionGrams on day 7 (week 1 boundary)', () => {
    expect(computeDailyTarget(basePlan, '2026-03-18')).toBe(7.5);
  });

  it('drops again on day 14 (week 2 boundary)', () => {
    expect(computeDailyTarget(basePlan, '2026-03-25')).toBe(7.0);
  });

  it('returns 0 when math would go negative (far future date)', () => {
    // 8g / 0.5g per week = 16 weeks to zero; day 112 + is past zero
    expect(computeDailyTarget(basePlan, '2026-07-13')).toBe(0);
  });

  it('returns taperStartGrams for date before plan start', () => {
    expect(computeDailyTarget(basePlan, '2026-03-10')).toBe(8.0);
  });

  it('returns taperStartGrams for a date well before plan start', () => {
    expect(computeDailyTarget(basePlan, '2026-01-01')).toBe(8.0);
  });

  it('rounds to 1 decimal place', () => {
    const plan: TaperPlan = {
      taperStartDate: '2026-03-11',
      taperStartGrams: 7.3,
      weeklyReductionGrams: 0.5,
    };
    // week 1: 7.3 - 0.5 = 6.8
    expect(computeDailyTarget(plan, '2026-03-18')).toBe(6.8);
  });
});

describe('computeDaysRemaining', () => {
  it('returns 112 on start date (8g / 0.5g = 16 weeks = 112 days)', () => {
    // 8 / 0.5 = 16 weeks * 7 days = 112 days
    expect(computeDaysRemaining(basePlan, '2026-03-11')).toBe(112);
  });

  it('returns 0 when today is the completion date', () => {
    // 16 weeks after 2026-03-11 = 2026-07-08
    expect(computeDaysRemaining(basePlan, '2026-07-08')).toBe(0);
  });

  it('returns 0 when today is past completion date', () => {
    expect(computeDaysRemaining(basePlan, '2026-08-01')).toBe(0);
  });

  it('decrements correctly mid-plan', () => {
    // After 7 days (one week passed), 15 weeks remain = 105 days
    expect(computeDaysRemaining(basePlan, '2026-03-18')).toBe(105);
  });
});

describe('buildTaperProjection', () => {
  it('generates array from start to 0g', () => {
    const projection = buildTaperProjection(basePlan);
    // 16 weeks * 7 days + 1 (inclusive of start day and last day)
    expect(projection.length).toBe(16 * 7 + 1);
  });

  it('first element has the start date and taperStartGrams', () => {
    const projection = buildTaperProjection(basePlan);
    expect(projection[0].date).toBe('2026-03-11');
    expect(projection[0].target).toBe(8.0);
  });

  it('last element has target 0', () => {
    const projection = buildTaperProjection(basePlan);
    expect(projection[projection.length - 1].target).toBe(0);
  });

  it('returns consecutive dates', () => {
    const projection = buildTaperProjection(basePlan);
    // Check that day 1 is one day after day 0
    const d0 = new Date(projection[0].date.replace(/-/g, '/'));
    const d1 = new Date(projection[1].date.replace(/-/g, '/'));
    const diffMs = d1.getTime() - d0.getTime();
    expect(diffMs).toBe(24 * 60 * 60 * 1000);
  });

  it('step-down happens at 7-day boundaries', () => {
    const projection = buildTaperProjection(basePlan);
    // index 6 = day 6 (still week 0) => 8.0
    expect(projection[6].target).toBe(8.0);
    // index 7 = day 7 (week 1 starts) => 7.5
    expect(projection[7].target).toBe(7.5);
  });
});
