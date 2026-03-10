import { db } from '@/lib/db';
import { usePreferences } from '@/lib/store';
import { evaluateMilestones } from '@/lib/milestoneEngine';

/**
 * Seed the app with 14 days of realistic sample data.
 * Deterministic — no Math.random — so results are predictable and testable.
 * Idempotent — clears existing data first.
 */
export async function seedSampleData(): Promise<void> {
  // 1. Clear existing data
  await db.doses.clear();
  await db.cravings.clear();
  await db.milestones.clear();

  // 2. Set preferences BEFORE seeding so evaluateMilestones() sees them
  const prefs = usePreferences.getState();
  prefs.setUnit('grams');
  prefs.setCapsuleWeight(0.5);
  prefs.setWeeklyReductionTarget(2);
  prefs.setDailyAmountGoal(8);
  prefs.setDailyDoseCountGoal(4);
  prefs.setFirstDoseHourGoal(10);
  prefs.setOnboardingPhase('complete');

  // Helper: build a UTC ISO string from (daysAgo, hour, minute)
  // We compute dates relative to today, anchored at UTC midnight so the
  // day boundary is consistent regardless of local timezone.
  const today = new Date();
  const todayUTC = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());

  function ts(daysAgo: number, hour: number, minute = 0): string {
    return new Date(todayUTC - daysAgo * 86400000 + hour * 3600000 + minute * 60000).toISOString();
  }

  // 3. Build doses
  // Days 13-7 ago: baseline period — 3-5 doses/day, ~10g/day total
  // Days 6-0 ago:  tapering period — 2-4 doses/day, ~6g/day total
  type DoseInput = { amount: number; unit: 'grams'; gramsEquivalent: number; timestamp: string; mood?: 'rough' | 'okay' | 'good' };

  const doses: DoseInput[] = [
    // --- Baseline week (days 13-7 ago) ---
    // Day 13: 4 doses, ~10g
    { amount: 2.5, unit: 'grams', gramsEquivalent: 2.5, timestamp: ts(13, 7, 30), mood: 'rough' },
    { amount: 2,   unit: 'grams', gramsEquivalent: 2,   timestamp: ts(13, 12, 0) },
    { amount: 3,   unit: 'grams', gramsEquivalent: 3,   timestamp: ts(13, 16, 30), mood: 'okay' },
    { amount: 2.5, unit: 'grams', gramsEquivalent: 2.5, timestamp: ts(13, 20, 0) },

    // Day 12: 5 doses, ~12g
    { amount: 2,   unit: 'grams', gramsEquivalent: 2,   timestamp: ts(12, 7, 0), mood: 'rough' },
    { amount: 2.5, unit: 'grams', gramsEquivalent: 2.5, timestamp: ts(12, 10, 30) },
    { amount: 2,   unit: 'grams', gramsEquivalent: 2,   timestamp: ts(12, 13, 30), mood: 'okay' },
    { amount: 3,   unit: 'grams', gramsEquivalent: 3,   timestamp: ts(12, 17, 0) },
    { amount: 2.5, unit: 'grams', gramsEquivalent: 2.5, timestamp: ts(12, 21, 0), mood: 'good' },

    // Day 11: 4 doses, ~10g
    { amount: 2,   unit: 'grams', gramsEquivalent: 2,   timestamp: ts(11, 8, 0) },
    { amount: 3,   unit: 'grams', gramsEquivalent: 3,   timestamp: ts(11, 12, 30), mood: 'okay' },
    { amount: 2.5, unit: 'grams', gramsEquivalent: 2.5, timestamp: ts(11, 16, 0) },
    { amount: 2.5, unit: 'grams', gramsEquivalent: 2.5, timestamp: ts(11, 20, 30), mood: 'rough' },

    // Day 10: 3 doses, ~8g
    { amount: 3,   unit: 'grams', gramsEquivalent: 3,   timestamp: ts(10, 8, 30), mood: 'rough' },
    { amount: 2.5, unit: 'grams', gramsEquivalent: 2.5, timestamp: ts(10, 14, 0) },
    { amount: 2.5, unit: 'grams', gramsEquivalent: 2.5, timestamp: ts(10, 19, 30), mood: 'okay' },

    // Day 9: 4 doses, ~10g
    { amount: 2,   unit: 'grams', gramsEquivalent: 2,   timestamp: ts(9, 7, 45) },
    { amount: 2.5, unit: 'grams', gramsEquivalent: 2.5, timestamp: ts(9, 11, 30), mood: 'good' },
    { amount: 2.5, unit: 'grams', gramsEquivalent: 2.5, timestamp: ts(9, 15, 0) },
    { amount: 3,   unit: 'grams', gramsEquivalent: 3,   timestamp: ts(9, 20, 0), mood: 'okay' },

    // Day 8: 4 doses, ~10g
    { amount: 2.5, unit: 'grams', gramsEquivalent: 2.5, timestamp: ts(8, 8, 0), mood: 'rough' },
    { amount: 2.5, unit: 'grams', gramsEquivalent: 2.5, timestamp: ts(8, 12, 30) },
    { amount: 3,   unit: 'grams', gramsEquivalent: 3,   timestamp: ts(8, 16, 0), mood: 'okay' },
    { amount: 2,   unit: 'grams', gramsEquivalent: 2,   timestamp: ts(8, 21, 0) },

    // Day 7: 4 doses, ~9g
    { amount: 2,   unit: 'grams', gramsEquivalent: 2,   timestamp: ts(7, 9, 0) },
    { amount: 2.5, unit: 'grams', gramsEquivalent: 2.5, timestamp: ts(7, 13, 0), mood: 'good' },
    { amount: 2,   unit: 'grams', gramsEquivalent: 2,   timestamp: ts(7, 17, 30) },
    { amount: 2.5, unit: 'grams', gramsEquivalent: 2.5, timestamp: ts(7, 21, 30), mood: 'okay' },

    // --- Tapering week (days 6-0 ago) ---
    // Day 6: 3 doses, ~7g
    { amount: 2.5, unit: 'grams', gramsEquivalent: 2.5, timestamp: ts(6, 10, 0), mood: 'okay' },
    { amount: 2,   unit: 'grams', gramsEquivalent: 2,   timestamp: ts(6, 14, 30) },
    { amount: 2.5, unit: 'grams', gramsEquivalent: 2.5, timestamp: ts(6, 19, 0), mood: 'good' },

    // Day 5: 3 doses, ~6.5g
    { amount: 2,   unit: 'grams', gramsEquivalent: 2,   timestamp: ts(5, 10, 30), mood: 'rough' },
    { amount: 2,   unit: 'grams', gramsEquivalent: 2,   timestamp: ts(5, 14, 0) },
    { amount: 2.5, unit: 'grams', gramsEquivalent: 2.5, timestamp: ts(5, 18, 30), mood: 'okay' },

    // Day 4: 3 doses, ~6g — first dose after noon (UTC 12+) for milestone
    { amount: 2,   unit: 'grams', gramsEquivalent: 2,   timestamp: ts(4, 12, 15), mood: 'rough' },
    { amount: 2,   unit: 'grams', gramsEquivalent: 2,   timestamp: ts(4, 16, 0) },
    { amount: 2,   unit: 'grams', gramsEquivalent: 2,   timestamp: ts(4, 20, 30), mood: 'okay' },

    // Day 3: 3 doses, ~6.5g
    { amount: 2,   unit: 'grams', gramsEquivalent: 2,   timestamp: ts(3, 10, 0) },
    { amount: 2,   unit: 'grams', gramsEquivalent: 2,   timestamp: ts(3, 14, 30), mood: 'good' },
    { amount: 2.5, unit: 'grams', gramsEquivalent: 2.5, timestamp: ts(3, 19, 0) },

    // Day 2: 2 doses, ~4g — under baseline goal (8g)
    { amount: 2,   unit: 'grams', gramsEquivalent: 2,   timestamp: ts(2, 11, 0), mood: 'good' },
    { amount: 2,   unit: 'grams', gramsEquivalent: 2,   timestamp: ts(2, 17, 30) },

    // Day 1 (yesterday): 3 doses, ~6g
    { amount: 2,   unit: 'grams', gramsEquivalent: 2,   timestamp: ts(1, 10, 30), mood: 'okay' },
    { amount: 2,   unit: 'grams', gramsEquivalent: 2,   timestamp: ts(1, 14, 0) },
    { amount: 2,   unit: 'grams', gramsEquivalent: 2,   timestamp: ts(1, 19, 30), mood: 'good' },

    // Day 0 (today): 2 doses so far
    { amount: 1.5, unit: 'grams', gramsEquivalent: 1.5, timestamp: ts(0, 11, 0) },
    { amount: 2,   unit: 'grams', gramsEquivalent: 2,   timestamp: ts(0, 15, 0), mood: 'okay' },
  ];

  await db.doses.bulkAdd(doses as Parameters<typeof db.doses.bulkAdd>[0]);

  // 4. Build cravings — 10 spread across 14 days, more in the tapering week
  type CravingInput = { intensity: 1 | 2 | 3 | 4 | 5; timestamp: string };

  const cravings: CravingInput[] = [
    { intensity: 3, timestamp: ts(13, 9, 0) },
    { intensity: 4, timestamp: ts(11, 11, 0) },
    { intensity: 2, timestamp: ts(9, 15, 30) },
    { intensity: 3, timestamp: ts(7, 10, 0) },
    // Tapering week — more frequent
    { intensity: 4, timestamp: ts(6, 8, 30) },
    { intensity: 5, timestamp: ts(5, 9, 0) },
    { intensity: 3, timestamp: ts(4, 7, 30) },
    { intensity: 4, timestamp: ts(3, 8, 0) },
    { intensity: 3, timestamp: ts(2, 9, 30) },
    { intensity: 2, timestamp: ts(0, 9, 0) },
  ];

  await db.cravings.bulkAdd(cravings as Parameters<typeof db.cravings.bulkAdd>[0]);

  // 5. Evaluate milestones based on seeded data + preferences
  await evaluateMilestones();
}
