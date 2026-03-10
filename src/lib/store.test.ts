import { describe, it, expect, beforeEach } from 'vitest';
import { usePreferences } from '@/lib/store';

beforeEach(() => {
  // Reset store to initial state before each test
  usePreferences.setState({
    unit: 'grams',
    capsuleWeight: 0.5,
    onboardingComplete: false,
  });
});

describe('usePreferences', () => {
  it('has correct initial state', () => {
    const state = usePreferences.getState();
    expect(state.unit).toBe('grams');
    expect(state.capsuleWeight).toBe(0.5);
    expect(state.onboardingComplete).toBe(false);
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

  it('setOnboardingComplete updates onboardingComplete', () => {
    usePreferences.getState().setOnboardingComplete(true);
    expect(usePreferences.getState().onboardingComplete).toBe(true);
  });
});
