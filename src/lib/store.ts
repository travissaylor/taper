import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type Unit = 'grams' | 'capsules';

interface PreferencesState {
  unit: Unit;
  capsuleWeight: number; // grams per capsule
  onboardingComplete: boolean;
  setUnit: (unit: Unit) => void;
  setCapsuleWeight: (weight: number) => void;
  setOnboardingComplete: (complete: boolean) => void;
}

export const usePreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      unit: 'grams',
      capsuleWeight: 0.5,
      onboardingComplete: false,
      setUnit: (unit) => set({ unit }),
      setCapsuleWeight: (capsuleWeight) => set({ capsuleWeight }),
      setOnboardingComplete: (onboardingComplete) => set({ onboardingComplete }),
    }),
    {
      name: 'taper-preferences', // localStorage key
      storage: createJSONStorage(() => localStorage),
    }
  )
);
