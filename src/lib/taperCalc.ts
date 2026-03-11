/**
 * Fixed-gram step-down taper model.
 * All functions are pure — no side effects, no imports from store or db.
 *
 * IMPORTANT: For date arithmetic, dates are parsed with local timezone by replacing
 * hyphens with slashes: new Date('2026/03/11'). This avoids the UTC off-by-one bug
 * where ISO date strings without time are treated as UTC midnight.
 */

export interface TaperPlan {
  taperStartDate: string;       // YYYY-MM-DD
  taperStartGrams: number;      // e.g. 8.0
  weeklyReductionGrams: number; // e.g. 0.5
}

/**
 * Parse a YYYY-MM-DD date string as a local-timezone Date to avoid UTC off-by-one.
 */
function parseLocalDate(dateStr: string): Date {
  return new Date(dateStr.replace(/-/g, '/'));
}

/**
 * Compute the daily target for a given date using the step-down model.
 * Target is constant for 7 days from start, then drops by weeklyReductionGrams
 * at each 7-day boundary. Returns taperStartGrams for dates before plan start.
 * Returns 0 if the computed target would go below 0.
 * Result rounded to 1 decimal place.
 */
export function computeDailyTarget(plan: TaperPlan, date: string): number {
  const startDate = parseLocalDate(plan.taperStartDate);
  const targetDate = parseLocalDate(date);
  const daysDiff = Math.floor(
    (targetDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (daysDiff < 0) return plan.taperStartGrams;
  const weeksPassed = Math.floor(daysDiff / 7);
  const target = plan.taperStartGrams - weeksPassed * plan.weeklyReductionGrams;
  return Math.max(0, Math.round(target * 10) / 10);
}

/**
 * Compute days remaining until the taper plan reaches 0g.
 * Completion date = taperStartDate + (ceil(taperStartGrams / weeklyReductionGrams) * 7) days.
 * Returns 0 if already past completion.
 */
export function computeDaysRemaining(plan: TaperPlan, today: string): number {
  const weeksToZero = Math.ceil(plan.taperStartGrams / plan.weeklyReductionGrams);
  const startDate = parseLocalDate(plan.taperStartDate);
  const completionDate = new Date(startDate);
  completionDate.setDate(completionDate.getDate() + weeksToZero * 7);
  const todayDate = parseLocalDate(today);
  const diffMs = completionDate.getTime() - todayDate.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
}

/**
 * Generate the full projection dataset from plan start to completion at 0g.
 * Returns array of { date: string, target: number } for every day in the plan window,
 * inclusive of start day and final day at 0g.
 * Length = (ceil(taperStartGrams / weeklyReductionGrams) * 7) + 1
 */
export function buildTaperProjection(
  plan: TaperPlan
): Array<{ date: string; target: number }> {
  const weeksToZero = Math.ceil(plan.taperStartGrams / plan.weeklyReductionGrams);
  const totalDays = weeksToZero * 7;
  const result: Array<{ date: string; target: number }> = [];
  const startDate = parseLocalDate(plan.taperStartDate);

  for (let i = 0; i <= totalDays; i++) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + i);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    result.push({ date: dateStr, target: computeDailyTarget(plan, dateStr) });
  }

  return result;
}
