'use client';

import { useState } from 'react';
import { usePreferences } from '@/lib/store';
import { sanitizeDecimalInput, convertAmount } from '@/lib/inputUtils';
import type { Unit } from '@/lib/store';

export function TaperSetupScreen() {
  const unit = usePreferences((s) => s.unit);
  const capsuleWeight = usePreferences((s) => s.capsuleWeight);
  const setUnit = usePreferences((s) => s.setUnit);
  const setCapsuleWeight = usePreferences((s) => s.setCapsuleWeight);
  const setTaperPlan = usePreferences((s) => s.setTaperPlan);
  const setTaperSetupDismissed = usePreferences((s) => s.setTaperSetupDismissed);

  const [capsuleWeightText, setCapsuleWeightText] = useState(String(capsuleWeight));

  // Default weekly reduction is 0.5g — convert to current unit for display
  const defaultReduction =
    unit === 'capsules' ? convertAmount('0.5', 'grams', 'capsules', capsuleWeight) : '0.5';

  const [dose, setDose] = useState('');
  const [reduction, setReduction] = useState(defaultReduction);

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

  function handleStart() {
    if (!isValid) return;
    // Always store in grams
    const startGrams =
      unit === 'capsules' ? doseNum * capsuleWeight : doseNum;
    const weeklyReductionGrams =
      unit === 'capsules' ? reductionNum * capsuleWeight : reductionNum;

    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const todayStr = `${year}-${month}-${day}`;

    setTaperPlan(todayStr, startGrams, weeklyReductionGrams);
  }

  function handleSkip() {
    setTaperSetupDismissed(true);
  }

  const unitLabel = unit === 'grams' ? 'grams per day' : 'capsules per day';
  const reductionLabel = unit === 'grams' ? 'grams per week' : 'capsules per week';

  return (
    <main className="bg-white min-h-screen flex items-start justify-center">
      <div className="w-full max-w-md px-6 py-12">
        <h1 className="text-2xl font-semibold text-stone-900 mb-2">Set Your Pace</h1>
        <p className="text-stone-500 text-sm mb-8">
          How much are you taking now, and how quickly do you want to reduce?
        </p>

        {/* Unit toggle */}
        <section className="mb-6">
          <p className="text-xs font-medium uppercase tracking-wider text-teal-700 mb-3">
            Unit
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => handleUnitToggle('grams')}
              className={`flex-1 rounded-lg border-2 py-3 text-sm font-medium transition-colors ${
                unit === 'grams'
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-stone-200 bg-white text-stone-700 hover:border-teal-400'
              }`}
            >
              Grams
            </button>
            <button
              onClick={() => handleUnitToggle('capsules')}
              className={`flex-1 rounded-lg border-2 py-3 text-sm font-medium transition-colors ${
                unit === 'capsules'
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-stone-200 bg-white text-stone-700 hover:border-teal-400'
              }`}
            >
              Capsules
            </button>
          </div>
        </section>

        {/* Capsule weight — only visible when unit is capsules */}
        {unit === 'capsules' && (
          <section className="mb-6">
            <label htmlFor="setup-capsule-weight" className="block text-xs font-medium uppercase tracking-wider text-teal-700 mb-3">
              Grams per capsule
            </label>
            <div className="flex items-center gap-3">
              <input
                id="setup-capsule-weight"
                type="text"
                inputMode="decimal"
                placeholder="e.g. 0.5"
                value={capsuleWeightText}
                onChange={(e) => handleCapsuleWeightChange(e.target.value)}
                className="w-28 rounded-lg border-2 border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 focus:border-teal-600 focus:outline-none"
              />
              <span className="text-sm text-stone-500">g / capsule</span>
            </div>
            <p className="text-xs text-stone-400 mt-2">
              Typical capsule weight is 0.5g. Check your capsule packaging.
            </p>
          </section>
        )}

        {/* Current daily dose */}
        <section className="mb-6">
          <label
            htmlFor="setup-dose"
            className="block text-xs font-medium uppercase tracking-wider text-teal-700 mb-3"
          >
            Current daily dose
          </label>
          <div className="flex items-center gap-3">
            <input
              id="setup-dose"
              type="text"
              inputMode="decimal"
              placeholder="e.g. 8"
              value={dose}
              onChange={(e) => setDose(sanitizeDecimalInput(e.target.value))}
              className="w-full rounded-lg border-2 border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 focus:border-teal-600 focus:outline-none"
            />
            <span className="text-sm text-stone-500 whitespace-nowrap">{unitLabel}</span>
          </div>
        </section>

        {/* Weekly reduction */}
        <section className="mb-8">
          <label
            htmlFor="setup-reduction"
            className="block text-xs font-medium uppercase tracking-wider text-teal-700 mb-3"
          >
            Weekly reduction
          </label>
          <div className="flex items-center gap-3">
            <input
              id="setup-reduction"
              type="text"
              inputMode="decimal"
              placeholder="e.g. 0.5"
              value={reduction}
              onChange={(e) => setReduction(sanitizeDecimalInput(e.target.value))}
              className="w-full rounded-lg border-2 border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 focus:border-teal-600 focus:outline-none"
            />
            <span className="text-sm text-stone-500 whitespace-nowrap">{reductionLabel}</span>
          </div>
        </section>

        {/* Start My Plan button */}
        <button
          onClick={handleStart}
          disabled={!isValid}
          className="w-full py-4 rounded-lg bg-teal-600 text-white font-semibold text-base active:bg-teal-700 active:scale-[0.97] transition-all duration-100 disabled:opacity-40 disabled:cursor-not-allowed mb-4"
        >
          Start My Plan
        </button>

        {/* Skip for now */}
        <div className="text-center">
          <button
            onClick={handleSkip}
            className="text-sm text-stone-500 hover:text-stone-700 transition-colors"
          >
            Skip for now
          </button>
          <p className="text-xs text-stone-400 mt-1">You can set this up later in Settings.</p>
        </div>
      </div>
    </main>
  );
}
