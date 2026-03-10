export interface TaperPlan {
  baselineAvgGrams: number;  // measured daily average
  weeklyTargetGrams: number; // first week's daily target
  reductionRate: number;     // 0.10 = 10%
}

/**
 * Compute a ~10% weekly taper plan from a daily baseline average.
 * Result is rounded to 1 decimal place.
 * Pure function — no side effects.
 */
export function computeTaperPlan(avgDailyGrams: number, reductionRate = 0.1): TaperPlan {
  const baselineAvgGrams = Math.round(avgDailyGrams * 10) / 10;
  const weeklyTargetGrams = Math.round(avgDailyGrams * (1 - reductionRate) * 10) / 10;
  return {
    baselineAvgGrams,
    weeklyTargetGrams,
    reductionRate,
  };
}
