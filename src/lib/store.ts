import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type Unit = 'grams' | 'capsules';

interface PreferencesState {
  unit: Unit;
  capsuleWeight: number; // grams per capsule
  setUnit: (unit: Unit) => void;
  setCapsuleWeight: (weight: number) => void;
}

export const usePreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      unit: 'grams',
      capsuleWeight: 0.5,
      setUnit: (unit) => set({ unit }),
      setCapsuleWeight: (capsuleWeight) => set({ capsuleWeight }),
    }),
    {
      name: 'taper-preferences', // localStorage key
      storage: createJSONStorage(() => localStorage),
      version: 3,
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
        if (version < 3) {
          // Remove dead goal fields and force onboarding complete
          s.onboardingPhase = 'complete';
          delete s.dailyAmountGoalGrams;
          delete s.dailyDoseCountGoal;
          delete s.firstDoseHourGoal;
          delete s.weeklyReductionTargetGrams;
        }
        return s as unknown as PreferencesState;
      },
    }
  )
);
