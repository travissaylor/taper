'use client';

import { useState } from 'react';
import { usePreferences } from '@/lib/store';
import { sanitizeDecimalInput, convertAmount } from '@/lib/inputUtils';
import type { Unit } from '@/lib/store';

interface TaperSetupScreenProps {
  /** When true, pre-populates from store and shows "Save Changes" instead of "Start My Plan" */
  editing?: boolean;
  /** Called after saving or skipping when in editing mode */
  onClose?: () => void;
}

export function TaperSetupScreen({ editing = false, onClose }: TaperSetupScreenProps) {
  const unit = usePreferences((s) => s.unit);
  const capsuleWeight = usePreferences((s) => s.capsuleWeight);
  const setUnit = usePreferences((s) => s.setUnit);
  const setCapsuleWeight = usePreferences((s) => s.setCapsuleWeight);
  const setTaperPlan = usePreferences((s) => s.setTaperPlan);
  const setTaperSetupDismissed = usePreferences((s) => s.setTaperSetupDismissed);
  const taperStartGrams = usePreferences((s) => s.taperStartGrams);
  const weeklyReductionGrams = usePreferences((s) => s.weeklyReductionGrams);

  const [capsuleWeightText, setCapsuleWeightText] = useState(String(capsuleWeight));

  // Default weekly reduction is 0.5g — convert to current unit for display
  const defaultReduction =
    unit === 'capsules' ? convertAmount('0.5', 'grams', 'capsules', capsuleWeight) : '0.5';

  // Pre-populate from store when editing
  const initialDose = editing && taperStartGrams != null
    ? (unit === 'capsules' ? convertAmount(String(taperStartGrams), 'grams', 'capsules', capsuleWeight) : String(taperStartGrams))
    : '';
  const initialReduction = editing
    ? (unit === 'capsules' ? convertAmount(String(weeklyReductionGrams), 'grams', 'capsules', capsuleWeight) : String(weeklyReductionGrams))
    : defaultReduction;

  const [dose, setDose] = useState(initialDose);
  const [reduction, setReduction] = useState(initialReduction);

  const doseNum = parseFloat(dose);
  const reductionNum = parseFloat(reduction);
  const isValid =
    !isNaN(doseNum) && doseNum > 0 && !isNaN(reductionNum) && reductionNum > 0;

  function handleCapsuleWeightChange(raw: string) {
    const sanitized = sanitizeDecimalInput(raw);
    setCapsuleWeightText(sanitized);
    const val = parseFloat(sanitized);
    if (!isNaN(val) && val > 0) {
      setCapsuleWeight(val);
    }
  }

  function handleUnitToggle(newUnit: Unit) {
    if (newUnit === unit) return;
    // Convert current input values to new unit
    setDose((prev) => (prev ? convertAmount(prev, unit, newUnit, capsuleWeight) : prev));
    setReduction((prev) => convertAmount(prev, unit, newUnit, capsuleWeight));
    setUnit(newUnit);
  }

  // Keep handleUnitToggle wired so the UnitToggle's store changes
  // propagate conversions in the local inputs
  // We listen to store unit changes via a wrapper
  // Actually UnitToggle directly writes to store, so we need to sync
  // Let's handle this by not using UnitToggle's built-in store write,
  // but instead using our own toggle buttons that call handleUnitToggle
  // For now, use custom toggle that matches UnitToggle styling but calls handleUnitToggle

  function handleStart() {
    if (!isValid) return;
    // Always store in grams
    const startGrams =
      unit === 'capsules' ? doseNum * capsuleWeight : doseNum;
    const weeklyReductionG =
      unit === 'capsules' ? reductionNum * capsuleWeight : reductionNum;

    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const todayStr = `${year}-${month}-${day}`;

    setTaperPlan(todayStr, startGrams, weeklyReductionG);
    onClose?.();
  }

  function handleSkip() {
    setTaperSetupDismissed(true);
    onClose?.();
  }

  const unitLabel = unit === 'grams' ? 'g/day' : 'caps/day';
  const reductionLabel = unit === 'grams' ? 'g/week' : 'caps/week';

  return (
    <main className="bg-background min-h-screen flex items-start justify-center">
      <div className="w-full max-w-md px-6 py-12">
        {/* Header */}
        <h1 className="font-headline text-3xl font-bold text-on-background tracking-[-0.02em] leading-[1.1] mb-2">
          {editing ? 'Edit Your Plan' : 'Set Your Pace'}
        </h1>
        <p className="font-body text-on-surface-variant text-sm mb-10 max-w-xs">
          {editing
            ? 'Adjust your taper plan to match your current progress and comfort level.'
            : 'How much are you taking now, and how quickly do you want to reduce?'}
        </p>

        {/* Unit toggle */}
        <section className="mb-8">
          <p className="font-body text-[11px] font-bold uppercase tracking-widest text-on-surface-variant mb-3">
            Unit
          </p>
          <div className="flex bg-surface-container-highest p-1.5 rounded-full">
            <button
              onClick={() => handleUnitToggle('grams')}
              className={`flex-1 py-2 px-4 rounded-full text-sm font-body transition-all ${
                unit === 'grams'
                  ? 'bg-surface-container-lowest text-primary font-semibold shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Grams
            </button>
            <button
              onClick={() => handleUnitToggle('capsules')}
              className={`flex-1 py-2 px-4 rounded-full text-sm font-body transition-all ${
                unit === 'capsules'
                  ? 'bg-surface-container-lowest text-primary font-semibold shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Capsules
            </button>
          </div>
        </section>

        {/* Capsule weight — only visible when unit is capsules */}
        {unit === 'capsules' && (
          <section className="mb-8">
            <label htmlFor="setup-capsule-weight" className="block font-body text-[11px] font-bold uppercase tracking-widest text-on-surface-variant mb-3">
              Grams per capsule
            </label>
            <div className="relative">
              <input
                id="setup-capsule-weight"
                type="text"
                inputMode="decimal"
                placeholder="e.g. 0.5"
                value={capsuleWeightText}
                onChange={(e) => handleCapsuleWeightChange(e.target.value)}
                className="w-full bg-surface-container-highest rounded-xl py-4 px-6 font-headline text-lg font-bold text-on-background focus:bg-surface-container-lowest focus:outline-none focus:ring-1 focus:ring-outline-variant/20 transition-colors"
              />
              <span className="absolute right-6 top-1/2 -translate-y-1/2 font-body text-sm text-on-surface-variant">g</span>
            </div>
            <p className="font-body text-xs text-on-surface-variant mt-2 opacity-60">
              Typical capsule weight is 0.5g. Check your capsule packaging.
            </p>
          </section>
        )}

        {/* Current daily dose */}
        <section className="mb-8">
          <label
            htmlFor="setup-dose"
            className="block font-body text-[11px] font-bold uppercase tracking-widest text-on-surface-variant mb-3"
          >
            Current daily dose
          </label>
          <div className="relative">
            <input
              id="setup-dose"
              type="text"
              inputMode="decimal"
              placeholder={unit === 'grams' ? 'e.g. 8' : 'e.g. 16'}
              value={dose}
              onChange={(e) => setDose(sanitizeDecimalInput(e.target.value))}
              className="w-full bg-surface-container-highest rounded-xl py-4 px-6 font-headline text-lg font-bold text-on-background focus:bg-surface-container-lowest focus:outline-none focus:ring-1 focus:ring-outline-variant/20 transition-colors"
            />
            <span className="absolute right-6 top-1/2 -translate-y-1/2 font-body text-sm text-on-surface-variant">{unitLabel}</span>
          </div>
        </section>

        {/* Weekly reduction */}
        <section className="mb-10">
          <label
            htmlFor="setup-reduction"
            className="block font-body text-[11px] font-bold uppercase tracking-widest text-on-surface-variant mb-3"
          >
            Weekly reduction
          </label>
          <div className="relative">
            <input
              id="setup-reduction"
              type="text"
              inputMode="decimal"
              placeholder="e.g. 0.5"
              value={reduction}
              onChange={(e) => setReduction(sanitizeDecimalInput(e.target.value))}
              className="w-full bg-surface-container-highest rounded-xl py-4 px-6 font-headline text-lg font-bold text-on-background focus:bg-surface-container-lowest focus:outline-none focus:ring-1 focus:ring-outline-variant/20 transition-colors"
            />
            <span className="absolute right-6 top-1/2 -translate-y-1/2 font-body text-sm text-on-surface-variant">{reductionLabel}</span>
          </div>
        </section>

        {/* Primary action button */}
        <button
          onClick={handleStart}
          disabled={!isValid}
          className="w-full py-4 rounded-2xl bg-primary text-on-primary font-headline font-bold text-base active:scale-[0.97] transition-all duration-100 disabled:opacity-40 disabled:cursor-not-allowed mb-4"
        >
          {editing ? 'Save Changes' : 'Start My Plan'}
        </button>

        {/* Skip for now — only on first-run */}
        {!editing && (
          <div className="text-center">
            <button
              onClick={handleSkip}
              className="text-sm text-on-surface-variant hover:text-on-surface transition-colors font-body"
            >
              Skip for now
            </button>
            <p className="font-body text-xs text-on-surface-variant opacity-60 mt-1">You can set this up later in Settings.</p>
          </div>
        )}
      </div>
    </main>
  );
}
