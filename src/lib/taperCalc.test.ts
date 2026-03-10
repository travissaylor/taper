import { describe, it, expect } from 'vitest';
import { computeTaperPlan, type TaperPlan } from '@/lib/taperCalc';

describe('computeTaperPlan', () => {
  it('returns correct values for 10g baseline (10% default reduction)', () => {
    const plan = computeTaperPlan(10);
    expect(plan.baselineAvgGrams).toBe(10);
    expect(plan.weeklyTargetGrams).toBe(9);
    expect(plan.reductionRate).toBe(0.1);
  });

  it('returns correct values for 7.3g baseline (rounded to 1 decimal)', () => {
    const plan = computeTaperPlan(7.3);
    expect(plan.baselineAvgGrams).toBe(7.3);
    expect(plan.weeklyTargetGrams).toBe(6.6);
    expect(plan.reductionRate).toBe(0.1);
  });

  it('returns correct values for 0g baseline', () => {
    const plan = computeTaperPlan(0);
    expect(plan.baselineAvgGrams).toBe(0);
    expect(plan.weeklyTargetGrams).toBe(0);
    expect(plan.reductionRate).toBe(0.1);
  });

  it('uses custom reduction rate when provided', () => {
    const plan = computeTaperPlan(10, 0.15);
    expect(plan.baselineAvgGrams).toBe(10);
    expect(plan.weeklyTargetGrams).toBe(8.5);
    expect(plan.reductionRate).toBe(0.15);
  });

  it('returns a TaperPlan with all required fields', () => {
    const plan = computeTaperPlan(5);
    expect(typeof plan.baselineAvgGrams).toBe('number');
    expect(typeof plan.weeklyTargetGrams).toBe('number');
    expect(typeof plan.reductionRate).toBe('number');
  });

  it('rounds baselineAvgGrams and weeklyTargetGrams to 1 decimal', () => {
    // 3.33... rounds to 3.3; target = 3.33 * 0.9 = 2.997 rounds to 3.0
    const plan = computeTaperPlan(10 / 3);
    expect(plan.baselineAvgGrams).toBe(3.3);
    expect(plan.weeklyTargetGrams).toBe(3.0);
  });
});
