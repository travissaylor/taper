import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type Unit = 'grams' | 'capsules';

export type OnboardingPhase =
  | 'unit_setup'   // Step 1: pick grams or capsules
  | 'baseline'     // Step 2: log naturally for 5-7 days (no targets)
  | 'taper_plan'   // Step 3: review and accept/adjust/skip taper suggestion
  | 'goal_setup'   // Step 4: pick soft goals
  | 'complete';    // Normal app use

interface PreferencesState {
  unit: Unit;
  capsuleWeight: number; // grams per capsule
  onboardingPhase: OnboardingPhase;
  // goals (null = not set)
  dailyAmountGoalGrams: number | null;
  dailyDoseCountGoal: number | null;
  firstDoseHourGoal: number | null;  // 0-23 hour target
  // taper plan
  weeklyReductionTargetGrams: number | null;  // null = skipped
  setUnit: (unit: Unit) => void;
  setCapsuleWeight: (weight: number) => void;
  setOnboardingPhase: (phase: OnboardingPhase) => void;
  setDailyAmountGoal: (grams: number | null) => void;
  setDailyDoseCountGoal: (count: number | null) => void;
  setFirstDoseHourGoal: (hour: number | null) => void;
  setWeeklyReductionTarget: (grams: number | null) => void;
}

export const usePreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      unit: 'grams',
      capsuleWeight: 0.5,
      onboardingPhase: 'unit_setup',
      dailyAmountGoalGrams: null,
      dailyDoseCountGoal: null,
      firstDoseHourGoal: null,
      weeklyReductionTargetGrams: null,
      setUnit: (unit) => set({ unit }),
      setCapsuleWeight: (capsuleWeight) => set({ capsuleWeight }),
      setOnboardingPhase: (onboardingPhase) => set({ onboardingPhase }),
      setDailyAmountGoal: (dailyAmountGoalGrams) => set({ dailyAmountGoalGrams }),
      setDailyDoseCountGoal: (dailyDoseCountGoal) => set({ dailyDoseCountGoal }),
      setFirstDoseHourGoal: (firstDoseHourGoal) => set({ firstDoseHourGoal }),
      setWeeklyReductionTarget: (weeklyReductionTargetGrams) => set({ weeklyReductionTargetGrams }),
    }),
    {
      name: 'taper-preferences', // localStorage key
      storage: createJSONStorage(() => localStorage),
      version: 2,
      migrate: (persistedState: unknown, version: number) => {
        const s = persistedState as Record<string, unknown>;
        if (version < 2) {
          // Migrate onboardingComplete boolean to onboardingPhase enum
          if (s.onboardingComplete === true) {
            s.onboardingPhase = 'complete';
          } else {
            s.onboardingPhase = 'unit_setup';
          }
          delete s.onboardingComplete;
        }
        return s as unknown as PreferencesState;
      },
    }
  )
);
