import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type Unit = 'grams' | 'capsules';

interface PreferencesState {
  unit: Unit;
  capsuleWeight: number; // grams per capsule
  taperStartDate: string | null;      // ISO date string e.g. "2026-03-11", null = no plan
  taperStartGrams: number | null;     // e.g. 8.0, null = no plan
  weeklyReductionGrams: number;       // default 0.5
  taperSetupDismissed: boolean;       // true = "Skip for now" was clicked
  setUnit: (unit: Unit) => void;
  setCapsuleWeight: (weight: number) => void;
  setTaperPlan: (startDate: string, startGrams: number, weeklyReduction: number) => void;
  clearTaperPlan: () => void;
  setTaperSetupDismissed: (v: boolean) => void;
}

export const usePreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      unit: 'grams',
      capsuleWeight: 0.5,
      taperStartDate: null,
      taperStartGrams: null,
      weeklyReductionGrams: 0.5,
      taperSetupDismissed: false,
      setUnit: (unit) => set({ unit }),
      setCapsuleWeight: (capsuleWeight) => set({ capsuleWeight }),
      setTaperPlan: (startDate, startGrams, weeklyReduction) =>
        set({
          taperStartDate: startDate,
          taperStartGrams: startGrams,
          weeklyReductionGrams: weeklyReduction,
        }),
      clearTaperPlan: () =>
        set({
          taperStartDate: null,
          taperStartGrams: null,
          weeklyReductionGrams: 0.5,
        }),
      setTaperSetupDismissed: (v) => set({ taperSetupDismissed: v }),
    }),
    {
      name: 'taper-preferences', // localStorage key
      storage: createJSONStorage(() => localStorage),
      version: 4,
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
        if (version < 4) {
          // Add taper plan fields — null = no plan set yet
          s.taperStartDate = null;
          s.taperStartGrams = null;
          s.weeklyReductionGrams = 0.5;
          s.taperSetupDismissed = false;
        }
        return s as unknown as PreferencesState;
      },
    }
  )
);
