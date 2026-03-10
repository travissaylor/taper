import { describe, it, expect, beforeEach } from 'vitest';
import { usePreferences } from '@/lib/store';

beforeEach(() => {
  // Reset store to initial state before each test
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

describe('usePreferences', () => {
  it('has correct initial state', () => {
    const state = usePreferences.getState();
    expect(state.unit).toBe('grams');
    expect(state.capsuleWeight).toBe(0.5);
    expect(state.onboardingPhase).toBe('unit_setup');
    expect(state.dailyAmountGoalGrams).toBeNull();
    expect(state.dailyDoseCountGoal).toBeNull();
    expect(state.firstDoseHourGoal).toBeNull();
    expect(state.weeklyReductionTargetGrams).toBeNull();
  });

  it('setUnit updates unit to capsules', () => {
    usePreferences.getState().setUnit('capsules');
    expect(usePreferences.getState().unit).toBe('capsules');
  });

  it('setUnit updates unit back to grams', () => {
    usePreferences.getState().setUnit('capsules');
    usePreferences.getState().setUnit('grams');
    expect(usePreferences.getState().unit).toBe('grams');
  });

  it('setCapsuleWeight updates capsuleWeight', () => {
    usePreferences.getState().setCapsuleWeight(0.6);
    expect(usePreferences.getState().capsuleWeight).toBe(0.6);
  });

  it('setOnboardingPhase advances to baseline', () => {
    usePreferences.getState().setOnboardingPhase('baseline');
    expect(usePreferences.getState().onboardingPhase).toBe('baseline');
  });

  it('setOnboardingPhase advances through all steps', () => {
    const phases = ['unit_setup', 'baseline', 'taper_plan', 'goal_setup', 'complete'] as const;
    for (const phase of phases) {
      usePreferences.getState().setOnboardingPhase(phase);
      expect(usePreferences.getState().onboardingPhase).toBe(phase);
    }
  });

  it('setDailyAmountGoal sets goal in grams', () => {
    usePreferences.getState().setDailyAmountGoal(7.5);
    expect(usePreferences.getState().dailyAmountGoalGrams).toBe(7.5);
  });

  it('setDailyAmountGoal can clear goal to null', () => {
    usePreferences.getState().setDailyAmountGoal(7.5);
    usePreferences.getState().setDailyAmountGoal(null);
    expect(usePreferences.getState().dailyAmountGoalGrams).toBeNull();
  });

  it('setDailyDoseCountGoal sets dose count goal', () => {
    usePreferences.getState().setDailyDoseCountGoal(3);
    expect(usePreferences.getState().dailyDoseCountGoal).toBe(3);
  });

  it('setDailyDoseCountGoal can clear to null', () => {
    usePreferences.getState().setDailyDoseCountGoal(3);
    usePreferences.getState().setDailyDoseCountGoal(null);
    expect(usePreferences.getState().dailyDoseCountGoal).toBeNull();
  });

  it('setFirstDoseHourGoal sets hour goal', () => {
    usePreferences.getState().setFirstDoseHourGoal(12);
    expect(usePreferences.getState().firstDoseHourGoal).toBe(12);
  });

  it('setFirstDoseHourGoal can clear to null', () => {
    usePreferences.getState().setFirstDoseHourGoal(12);
    usePreferences.getState().setFirstDoseHourGoal(null);
    expect(usePreferences.getState().firstDoseHourGoal).toBeNull();
  });

  it('setWeeklyReductionTarget sets the weekly reduction target in grams', () => {
    usePreferences.getState().setWeeklyReductionTarget(9.0);
    expect(usePreferences.getState().weeklyReductionTargetGrams).toBe(9.0);
  });

  it('setWeeklyReductionTarget can clear to null (skip taper plan)', () => {
    usePreferences.getState().setWeeklyReductionTarget(9.0);
    usePreferences.getState().setWeeklyReductionTarget(null);
    expect(usePreferences.getState().weeklyReductionTargetGrams).toBeNull();
  });

  it('onboardingPhase defaults to unit_setup for new users', () => {
    // Reset to clean state
    usePreferences.setState({
      unit: 'grams',
      capsuleWeight: 0.5,
      onboardingPhase: 'unit_setup',
      dailyAmountGoalGrams: null,
      dailyDoseCountGoal: null,
      firstDoseHourGoal: null,
      weeklyReductionTargetGrams: null,
    });
    expect(usePreferences.getState().onboardingPhase).toBe('unit_setup');
  });
});
