import { db } from '@/lib/db';
import { usePreferences } from '@/lib/store';

export const MILESTONE_DEFINITIONS = [
  {
    id: 'first_dose_logged',
    label: 'First dose logged',
    description: 'You started tracking — the most important step.',
  },
  {
    id: 'first_craving_logged',
    label: 'First craving resisted',
    description: 'You felt the urge and chose to log it instead.',
  },
  {
    id: 'five_days_logged',
    label: 'Five days of data',
    description: 'You have five days of honest data to work from.',
  },
  {
    id: 'first_day_under_baseline',
    label: 'First day below your baseline',
    description: 'You had a lighter day than your starting average.',
  },
  {
    id: 'first_dose_after_noon',
    label: 'First dose after noon',
    description: 'You waited until the afternoon for your first dose.',
  },
  {
    id: 'taper_plan_accepted',
    label: 'Taper plan set',
    description: 'You have a reduction goal. Progress starts here.',
  },
] as const;

export type MilestoneId = typeof MILESTONE_DEFINITIONS[number]['id'];

/**
 * Run after every dose or craving write. Checks all unearned milestones.
 * Uses db.milestones.put() — idempotent, never removes rows.
 * Safe to call multiple times.
 */
export async function evaluateMilestones(): Promise<void> {
  // Read all currently earned milestone IDs
  const earnedRows = await db.milestones.toArray();
  const earned = new Set(earnedRows.map((m) => m.id));

  const doses = await db.doses.toArray();
  const cravings = await db.cravings.toArray();

  const toEarn: Array<{ id: string; label: string; description: string }> = [];

  // first_dose_logged
  if (!earned.has('first_dose_logged') && doses.length >= 1) {
    toEarn.push(MILESTONE_DEFINITIONS.find((d) => d.id === 'first_dose_logged')!);
  }

  // first_craving_logged
  if (!earned.has('first_craving_logged') && cravings.length >= 1) {
    toEarn.push(MILESTONE_DEFINITIONS.find((d) => d.id === 'first_craving_logged')!);
  }

  // five_days_logged: 5+ distinct calendar days with doses
  if (!earned.has('five_days_logged')) {
    const distinctDays = new Set(doses.map((d) => d.timestamp.slice(0, 10)));
    if (distinctDays.size >= 5) {
      toEarn.push(MILESTONE_DEFINITIONS.find((d) => d.id === 'five_days_logged')!);
    }
  }

  // first_day_under_baseline: requires user has accepted a taper plan
  if (!earned.has('first_day_under_baseline')) {
    const { weeklyReductionTargetGrams, dailyAmountGoalGrams } = usePreferences.getState();
    if (weeklyReductionTargetGrams !== null && dailyAmountGoalGrams !== null) {
      // Group doses by day and sum gramsEquivalent
      const byDay = new Map<string, number>();
      for (const dose of doses) {
        const day = dose.timestamp.slice(0, 10);
        byDay.set(day, (byDay.get(day) ?? 0) + dose.gramsEquivalent);
      }
      // Check if any day's total is below the baseline
      const hasUnderBaselineDay = Array.from(byDay.values()).some(
        (dayTotal) => dayTotal < dailyAmountGoalGrams
      );
      if (hasUnderBaselineDay) {
        toEarn.push(MILESTONE_DEFINITIONS.find((d) => d.id === 'first_day_under_baseline')!);
      }
    }
  }

  // first_dose_after_noon: first dose of any day is at hour >= 12 (UTC)
  if (!earned.has('first_dose_after_noon') && doses.length >= 1) {
    // Group doses by day, find the earliest timestamp per day
    const firstDoseByDay = new Map<string, string>();
    for (const dose of doses) {
      const day = dose.timestamp.slice(0, 10);
      const current = firstDoseByDay.get(day);
      if (!current || dose.timestamp < current) {
        firstDoseByDay.set(day, dose.timestamp);
      }
    }
    // Check if any day's first dose is at noon or later (UTC hour)
    const hasNoonFirstDose = Array.from(firstDoseByDay.values()).some((ts) => {
      const hour = new Date(ts).getUTCHours();
      return hour >= 12;
    });
    if (hasNoonFirstDose) {
      toEarn.push(MILESTONE_DEFINITIONS.find((d) => d.id === 'first_dose_after_noon')!);
    }
  }

  // taper_plan_accepted: user has set a weekly reduction target
  if (!earned.has('taper_plan_accepted')) {
    const { weeklyReductionTargetGrams } = usePreferences.getState();
    if (weeklyReductionTargetGrams !== null) {
      toEarn.push(MILESTONE_DEFINITIONS.find((d) => d.id === 'taper_plan_accepted')!);
    }
  }

  // Write newly earned milestones to DB using put() for idempotency
  const now = new Date().toISOString();
  for (const def of toEarn) {
    await db.milestones.put({
      id: def.id,
      earnedAt: now,
      label: def.label,
      description: def.description,
    });
  }
}
