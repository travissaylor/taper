import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '@/lib/db';
import { usePreferences } from '@/lib/store';
import { evaluateMilestones, MILESTONE_DEFINITIONS } from '@/lib/milestoneEngine';

beforeEach(async () => {
  await Promise.all([
    db.doses.clear(),
    db.cravings.clear(),
    db.milestones.clear(),
  ]);
  // Reset store to clean state
  usePreferences.setState({
    unit: 'grams',
    capsuleWeight: 0.5,
    onboardingPhase: 'unit_setup',
    dailyAmountGoalGrams: null,
    dailyDoseCountGoal: null,
    firstDoseHourGoal: null,
    weeklyReductionTargetGrams: null,
  });
});

describe('MILESTONE_DEFINITIONS', () => {
  it('has at least 6 milestones defined', () => {
    expect(MILESTONE_DEFINITIONS.length).toBeGreaterThanOrEqual(6);
  });

  it('includes required milestone ids', () => {
    const ids = MILESTONE_DEFINITIONS.map((m) => m.id);
    expect(ids).toContain('first_dose_logged');
    expect(ids).toContain('first_craving_logged');
    expect(ids).toContain('five_days_logged');
    expect(ids).toContain('first_day_under_baseline');
    expect(ids).toContain('first_dose_after_noon');
    expect(ids).toContain('taper_plan_accepted');
  });
});

describe('evaluateMilestones', () => {
  it('awards first_dose_logged when 1+ dose exists', async () => {
    const now = new Date().toISOString();
    await db.doses.add({ amount: 3, unit: 'grams', gramsEquivalent: 3, timestamp: now });

    await evaluateMilestones();

    const milestone = await db.milestones.get('first_dose_logged');
    expect(milestone).toBeDefined();
    expect(milestone!.id).toBe('first_dose_logged');
  });

  it('does not award first_dose_logged when no doses exist', async () => {
    await evaluateMilestones();

    const milestone = await db.milestones.get('first_dose_logged');
    expect(milestone).toBeUndefined();
  });

  it('awards first_craving_logged when 1+ craving exists', async () => {
    const now = new Date().toISOString();
    await db.cravings.add({ intensity: 3, timestamp: now });

    await evaluateMilestones();

    const milestone = await db.milestones.get('first_craving_logged');
    expect(milestone).toBeDefined();
  });

  it('does not award first_craving_logged when no cravings exist', async () => {
    await evaluateMilestones();

    const milestone = await db.milestones.get('first_craving_logged');
    expect(milestone).toBeUndefined();
  });

  it('awards five_days_logged when 5+ distinct days have doses', async () => {
    // Add doses on 5 different days
    const days = [
      '2026-01-01T10:00:00.000Z',
      '2026-01-02T10:00:00.000Z',
      '2026-01-03T10:00:00.000Z',
      '2026-01-04T10:00:00.000Z',
      '2026-01-05T10:00:00.000Z',
    ];
    for (const timestamp of days) {
      await db.doses.add({ amount: 3, unit: 'grams', gramsEquivalent: 3, timestamp });
    }

    await evaluateMilestones();

    const milestone = await db.milestones.get('five_days_logged');
    expect(milestone).toBeDefined();
  });

  it('does not award five_days_logged when fewer than 5 distinct days', async () => {
    const days = [
      '2026-01-01T10:00:00.000Z',
      '2026-01-02T10:00:00.000Z',
      '2026-01-01T15:00:00.000Z', // same day as first — still only 2 distinct days
    ];
    for (const timestamp of days) {
      await db.doses.add({ amount: 3, unit: 'grams', gramsEquivalent: 3, timestamp });
    }

    await evaluateMilestones();

    const milestone = await db.milestones.get('five_days_logged');
    expect(milestone).toBeUndefined();
  });

  it('awards first_day_under_baseline when a day total is below baseline', async () => {
    // Set baseline in store: 10g average, 9g weekly target
    usePreferences.setState({
      weeklyReductionTargetGrams: 9,
      dailyAmountGoalGrams: 10,
    });

    // Add dose for a day that is under baseline (5g < 10g)
    await db.doses.add({ amount: 5, unit: 'grams', gramsEquivalent: 5, timestamp: '2026-01-01T10:00:00.000Z' });

    await evaluateMilestones();

    const milestone = await db.milestones.get('first_day_under_baseline');
    expect(milestone).toBeDefined();
  });

  it('does not award first_day_under_baseline when all days are at or above baseline', async () => {
    usePreferences.setState({
      weeklyReductionTargetGrams: 9,
      dailyAmountGoalGrams: 10,
    });

    // Day total = 12g, above baseline of 10g
    await db.doses.add({ amount: 12, unit: 'grams', gramsEquivalent: 12, timestamp: '2026-01-01T10:00:00.000Z' });

    await evaluateMilestones();

    const milestone = await db.milestones.get('first_day_under_baseline');
    expect(milestone).toBeUndefined();
  });

  it('skips first_day_under_baseline when weeklyReductionTargetGrams is null', async () => {
    // No taper plan accepted
    usePreferences.setState({ weeklyReductionTargetGrams: null });

    await db.doses.add({ amount: 3, unit: 'grams', gramsEquivalent: 3, timestamp: '2026-01-01T10:00:00.000Z' });

    await evaluateMilestones();

    const milestone = await db.milestones.get('first_day_under_baseline');
    expect(milestone).toBeUndefined();
  });

  it('awards first_dose_after_noon when first dose of a day has hour >= 12', async () => {
    // First dose at 13:00 (1pm)
    await db.doses.add({ amount: 3, unit: 'grams', gramsEquivalent: 3, timestamp: '2026-01-01T13:00:00.000Z' });

    await evaluateMilestones();

    const milestone = await db.milestones.get('first_dose_after_noon');
    expect(milestone).toBeDefined();
  });

  it('does not award first_dose_after_noon when first dose of every day is before noon', async () => {
    // First dose at 09:00 (9am)
    await db.doses.add({ amount: 3, unit: 'grams', gramsEquivalent: 3, timestamp: '2026-01-01T09:00:00.000Z' });
    // Second dose later the same day — still counts as afternoon dose, but first dose is before noon
    await db.doses.add({ amount: 3, unit: 'grams', gramsEquivalent: 3, timestamp: '2026-01-01T15:00:00.000Z' });

    await evaluateMilestones();

    const milestone = await db.milestones.get('first_dose_after_noon');
    expect(milestone).toBeUndefined();
  });

  it('awards taper_plan_accepted when weeklyReductionTargetGrams is not null', async () => {
    usePreferences.setState({ weeklyReductionTargetGrams: 9 });

    await evaluateMilestones();

    const milestone = await db.milestones.get('taper_plan_accepted');
    expect(milestone).toBeDefined();
  });

  it('does not award taper_plan_accepted when weeklyReductionTargetGrams is null', async () => {
    usePreferences.setState({ weeklyReductionTargetGrams: null });

    await evaluateMilestones();

    const milestone = await db.milestones.get('taper_plan_accepted');
    expect(milestone).toBeUndefined();
  });

  it('is idempotent — calling twice produces the same milestone count', async () => {
    const now = new Date().toISOString();
    await db.doses.add({ amount: 3, unit: 'grams', gramsEquivalent: 3, timestamp: now });
    await db.cravings.add({ intensity: 2, timestamp: now });

    await evaluateMilestones();
    const countAfterFirst = await db.milestones.count();

    await evaluateMilestones();
    const countAfterSecond = await db.milestones.count();

    expect(countAfterSecond).toBe(countAfterFirst);
  });

  it('deleting a dose and re-evaluating does NOT remove previously earned milestones', async () => {
    const now = new Date().toISOString();
    const id = await db.doses.add({ amount: 3, unit: 'grams', gramsEquivalent: 3, timestamp: now });

    await evaluateMilestones();
    expect(await db.milestones.get('first_dose_logged')).toBeDefined();

    // Delete the dose
    await db.doses.delete(id as number);

    // Re-evaluate — milestone should still be there
    await evaluateMilestones();
    expect(await db.milestones.get('first_dose_logged')).toBeDefined();
    expect(await db.milestones.count()).toBeGreaterThanOrEqual(1);
  });
});
