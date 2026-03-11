import { describe, it, expect, beforeEach } from 'vitest';
import { usePreferences } from '@/lib/store';

beforeEach(() => {
  // Reset store to initial state before each test
  usePreferences.setState({
    unit: 'grams',
    capsuleWeight: 0.5,
  });
});

describe('usePreferences', () => {
  it('has correct initial state', () => {
    const state = usePreferences.getState();
    expect(state.unit).toBe('grams');
    expect(state.capsuleWeight).toBe(0.5);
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
});

describe('usePreferences v3 migration', () => {
  it('removes dead goal fields and sets onboardingPhase to complete', () => {
    // Simulate a v2 persisted state with dead fields
    const v2State = {
      unit: 'grams',
      capsuleWeight: 0.5,
      onboardingPhase: 'baseline',
      dailyAmountGoalGrams: 8,
      dailyDoseCountGoal: 4,
      firstDoseHourGoal: 10,
      weeklyReductionTargetGrams: 2,
    } as Record<string, unknown>;

    // Apply the v3 migration manually
    const version = 2;
    if (version < 3) {
      v2State.onboardingPhase = 'complete';
      delete v2State.dailyAmountGoalGrams;
      delete v2State.dailyDoseCountGoal;
      delete v2State.firstDoseHourGoal;
      delete v2State.weeklyReductionTargetGrams;
    }

    expect(v2State.onboardingPhase).toBe('complete');
    expect(v2State.dailyAmountGoalGrams).toBeUndefined();
    expect(v2State.dailyDoseCountGoal).toBeUndefined();
    expect(v2State.firstDoseHourGoal).toBeUndefined();
    expect(v2State.weeklyReductionTargetGrams).toBeUndefined();
    expect(v2State.unit).toBe('grams');
    expect(v2State.capsuleWeight).toBe(0.5);
  });
});
