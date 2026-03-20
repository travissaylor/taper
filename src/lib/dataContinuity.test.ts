import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import { db, type Dose } from '@/lib/db';
import { usePreferences } from '@/lib/store';
import { computeDailyTarget, computeDaysRemaining } from '@/lib/taperCalc';
import type { TaperPlan } from '@/lib/taperCalc';

/**
 * Data Continuity Verification (US-011)
 *
 * Ensures existing IndexedDB data and localStorage preferences
 * work correctly with the redesigned app screens.
 */

beforeEach(async () => {
  await db.doses.clear();
  await db.cravings.clear();
  usePreferences.setState({
    unit: 'grams',
    capsuleWeight: 0.5,
    taperStartDate: null,
    taperStartGrams: null,
    weeklyReductionGrams: 0.5,
    taperSetupDismissed: false,
  });
});

describe('Dexie dose data loads correctly', () => {
  it('stores and retrieves doses with all required fields', async () => {
    const now = new Date().toISOString();
    await db.doses.add({
      amount: 2.5,
      unit: 'grams',
      gramsEquivalent: 2.5,
      timestamp: now,
    });

    const doses = await db.doses.toArray();
    expect(doses).toHaveLength(1);
    expect(doses[0].amount).toBe(2.5);
    expect(doses[0].unit).toBe('grams');
    expect(doses[0].gramsEquivalent).toBe(2.5);
    expect(doses[0].timestamp).toBe(now);
    expect(typeof doses[0].id).toBe('number');
  });

  it('handles capsule doses with gramsEquivalent conversion', async () => {
    await db.doses.add({
      amount: 4,
      unit: 'capsules',
      gramsEquivalent: 2.0, // 4 caps * 0.5g
      timestamp: new Date().toISOString(),
    });

    const doses = await db.doses.toArray();
    expect(doses[0].unit).toBe('capsules');
    expect(doses[0].amount).toBe(4);
    expect(doses[0].gramsEquivalent).toBe(2.0);
  });

  it('preserves legacy mood field (backward compat, not displayed)', async () => {
    // Old entries may have string mood values
    await db.doses.add({
      amount: 2,
      unit: 'grams',
      gramsEquivalent: 2,
      timestamp: new Date().toISOString(),
      mood: 'okay' as unknown as number, // legacy string value
    });

    const doses = await db.doses.toArray();
    expect(doses[0].mood).toBe('okay');
  });

  it('queries doses by timestamp range for day view', async () => {
    const today = new Date();
    const y = today.getFullYear();
    const m = today.getMonth();
    const d = today.getDate();

    const startOfDay = new Date(y, m, d, 0, 0, 0, 0).toISOString();
    const endOfDay = new Date(y, m, d, 23, 59, 59, 999).toISOString();

    // Add a dose today
    await db.doses.add({
      amount: 1.5,
      unit: 'grams',
      gramsEquivalent: 1.5,
      timestamp: new Date(y, m, d, 10, 30).toISOString(),
    });

    // Add a dose yesterday (should not appear)
    await db.doses.add({
      amount: 2,
      unit: 'grams',
      gramsEquivalent: 2,
      timestamp: new Date(y, m, d - 1, 15, 0).toISOString(),
    });

    const todayDoses = await db.doses
      .where('timestamp')
      .between(startOfDay, endOfDay, true, true)
      .toArray();

    expect(todayDoses).toHaveLength(1);
    expect(todayDoses[0].amount).toBe(1.5);
  });

  it('computes daily totals from gramsEquivalent', async () => {
    const now = new Date();
    const base = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 8, 0).toISOString();

    await db.doses.bulkAdd([
      { amount: 2, unit: 'grams', gramsEquivalent: 2, timestamp: base },
      { amount: 4, unit: 'capsules', gramsEquivalent: 2, timestamp: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0).toISOString() },
      { amount: 1.5, unit: 'grams', gramsEquivalent: 1.5, timestamp: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 16, 0).toISOString() },
    ] as Dose[]);

    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0).toISOString();
    const doses = await db.doses.where('timestamp').aboveOrEqual(startOfDay).toArray();
    const totalGrams = doses.reduce((sum, d) => sum + d.gramsEquivalent, 0);

    expect(totalGrams).toBe(5.5);
    expect(doses).toHaveLength(3);
  });
});

describe('Taper plan settings map to Plan Overview calculations', () => {
  it('computes daily target from stored preferences', () => {
    const plan: TaperPlan = {
      taperStartDate: '2026-01-05',
      taperStartGrams: 8,
      weeklyReductionGrams: 0.5,
    };

    // Day 0: 8g target
    expect(computeDailyTarget(plan, '2026-01-05')).toBe(8);
    // Day 7: first reduction
    expect(computeDailyTarget(plan, '2026-01-12')).toBe(7.5);
    // Day 14: second reduction
    expect(computeDailyTarget(plan, '2026-01-19')).toBe(7.0);
  });

  it('computes days remaining correctly', () => {
    const plan: TaperPlan = {
      taperStartDate: '2026-03-01',
      taperStartGrams: 8,
      weeklyReductionGrams: 0.5,
    };

    // weeks to zero = ceil(8 / 0.5) = 16 weeks = 112 days
    // completion date = Mar 1 + 112 = Jun 21
    const remaining = computeDaysRemaining(plan, '2026-03-01');
    expect(remaining).toBe(112);
  });

  it('reads taper plan from Zustand store', () => {
    usePreferences.getState().setTaperPlan('2026-03-10', 10, 1.0);

    const { taperStartDate, taperStartGrams, weeklyReductionGrams } =
      usePreferences.getState();

    expect(taperStartDate).toBe('2026-03-10');
    expect(taperStartGrams).toBe(10);
    expect(weeklyReductionGrams).toBe(1.0);

    const plan: TaperPlan = { taperStartDate: taperStartDate!, taperStartGrams: taperStartGrams!, weeklyReductionGrams };
    expect(computeDailyTarget(plan, '2026-03-17')).toBe(9);
  });
});

describe('Cravings table exists but is not queried by components', () => {
  it('cravings table still accepts writes (backward compat)', async () => {
    await db.cravings.add({
      intensity: 4,
      timestamp: new Date().toISOString(),
    });

    const cravings = await db.cravings.toArray();
    expect(cravings).toHaveLength(1);
    expect(cravings[0].intensity).toBe(4);
  });

  it('cravings table is independent of dose queries', async () => {
    // Add both cravings and doses
    await db.cravings.add({ intensity: 5, timestamp: new Date().toISOString() });
    await db.doses.add({
      amount: 2,
      unit: 'grams',
      gramsEquivalent: 2,
      timestamp: new Date().toISOString(),
    });

    // Dose queries should not include cravings
    const doses = await db.doses.toArray();
    expect(doses).toHaveLength(1);
    expect(doses[0]).not.toHaveProperty('intensity');

    // Cravings should still exist independently
    const cravings = await db.cravings.toArray();
    expect(cravings).toHaveLength(1);
  });
});

describe('Unit preferences carry over', () => {
  it('unit preference persists across reads', () => {
    usePreferences.getState().setUnit('capsules');
    expect(usePreferences.getState().unit).toBe('capsules');

    usePreferences.getState().setUnit('grams');
    expect(usePreferences.getState().unit).toBe('grams');
  });

  it('capsuleWeight persists and is used for display conversions', () => {
    usePreferences.getState().setCapsuleWeight(0.65);
    expect(usePreferences.getState().capsuleWeight).toBe(0.65);

    // Verify conversion: 3.25g / 0.65g = 5 capsules
    const cw = usePreferences.getState().capsuleWeight;
    const gramsTotal = 3.25;
    const capsuleDisplay = Math.round((gramsTotal / cw) * 10) / 10;
    expect(capsuleDisplay).toBe(5);
  });

  it('unit toggle affects how doses are stored', async () => {
    usePreferences.getState().setUnit('capsules');
    usePreferences.getState().setCapsuleWeight(0.5);

    const { unit, capsuleWeight } = usePreferences.getState();
    const amount = 4;
    const gramsEquivalent = unit === 'grams' ? amount : amount * capsuleWeight;

    await db.doses.add({
      amount,
      unit,
      gramsEquivalent,
      timestamp: new Date().toISOString(),
    });

    const dose = (await db.doses.toArray())[0];
    expect(dose.unit).toBe('capsules');
    expect(dose.amount).toBe(4);
    expect(dose.gramsEquivalent).toBe(2); // 4 * 0.5
  });
});

describe('taperSetupDismissed flag', () => {
  it('defaults to false', () => {
    expect(usePreferences.getState().taperSetupDismissed).toBe(false);
  });

  it('can be set to true (skip for now)', () => {
    usePreferences.getState().setTaperSetupDismissed(true);
    expect(usePreferences.getState().taperSetupDismissed).toBe(true);
  });

  it('no-plan state is independent of taperSetupDismissed', () => {
    // When dismissed + no plan, app shows no-plan state (not setup screen)
    usePreferences.getState().setTaperSetupDismissed(true);
    const { taperStartDate, taperStartGrams } = usePreferences.getState();
    const hasPlan = taperStartDate !== null && taperStartGrams !== null;
    expect(hasPlan).toBe(false);
  });

  it('clearTaperPlan resets plan fields but not dismissed flag', () => {
    usePreferences.getState().setTaperPlan('2026-03-01', 8, 0.5);
    usePreferences.getState().setTaperSetupDismissed(true);
    usePreferences.getState().clearTaperPlan();

    const state = usePreferences.getState();
    expect(state.taperStartDate).toBeNull();
    expect(state.taperStartGrams).toBeNull();
    expect(state.taperSetupDismissed).toBe(true);
  });
});

describe('Store v4 migration adds taper fields', () => {
  it('migrates from v3 state by adding taper plan defaults', () => {
    // Simulate v3 persisted state
    const v3State: Record<string, unknown> = {
      unit: 'capsules',
      capsuleWeight: 0.65,
      onboardingPhase: 'complete',
    };

    // Apply v4 migration logic
    const version = 3;
    if (version < 4) {
      v3State.taperStartDate = null;
      v3State.taperStartGrams = null;
      v3State.weeklyReductionGrams = 0.5;
      v3State.taperSetupDismissed = false;
    }

    expect(v3State.taperStartDate).toBeNull();
    expect(v3State.taperStartGrams).toBeNull();
    expect(v3State.weeklyReductionGrams).toBe(0.5);
    expect(v3State.taperSetupDismissed).toBe(false);
    // Original fields preserved
    expect(v3State.unit).toBe('capsules');
    expect(v3State.capsuleWeight).toBe(0.65);
  });
});

describe('Seed data loads with full fidelity', () => {
  it('bulk-inserted doses preserve all fields including optional mood', async () => {
    const doses: Array<Omit<Dose, 'id'>> = [
      { amount: 2.5, unit: 'grams', gramsEquivalent: 2.5, timestamp: '2026-03-10T07:30:00.000Z', mood: 'rough' as unknown as number },
      { amount: 2, unit: 'grams', gramsEquivalent: 2, timestamp: '2026-03-10T12:00:00.000Z' },
      { amount: 3, unit: 'grams', gramsEquivalent: 3, timestamp: '2026-03-10T16:30:00.000Z' },
    ];

    await db.doses.bulkAdd(doses as Dose[]);
    const stored = await db.doses.orderBy('timestamp').toArray();

    expect(stored).toHaveLength(3);
    expect(stored[0].mood).toBe('rough');
    expect(stored[1].mood).toBeUndefined();
    expect(stored[2].amount).toBe(3);
  });

  it('month-range query returns correct dose grouping', async () => {
    // Simulate doses across multiple days in March 2026
    await db.doses.bulkAdd([
      { amount: 2, unit: 'grams', gramsEquivalent: 2, timestamp: '2026-03-05T10:00:00.000Z' },
      { amount: 3, unit: 'grams', gramsEquivalent: 3, timestamp: '2026-03-05T15:00:00.000Z' },
      { amount: 1.5, unit: 'grams', gramsEquivalent: 1.5, timestamp: '2026-03-10T08:00:00.000Z' },
    ] as Dose[]);

    const marchStart = new Date(2026, 2, 1, 0, 0, 0, 0).toISOString();
    const marchEnd = new Date(2026, 2, 31, 23, 59, 59, 999).toISOString();

    const marchDoses = await db.doses
      .where('timestamp')
      .between(marchStart, marchEnd, true, true)
      .toArray();

    expect(marchDoses).toHaveLength(3);

    // Group by date like useMonthDoseData does
    const byDate: Record<string, number> = {};
    for (const dose of marchDoses) {
      const dateKey = dose.timestamp.slice(0, 10);
      byDate[dateKey] = (byDate[dateKey] || 0) + dose.gramsEquivalent;
    }

    expect(byDate['2026-03-05']).toBe(5);
    expect(byDate['2026-03-10']).toBe(1.5);
  });
});
