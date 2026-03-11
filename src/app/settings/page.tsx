'use client';

import { useState } from 'react';
import { usePreferences } from '@/lib/store';
import { useHasMounted } from '@/hooks/useHasMounted';
import { db } from '@/lib/db';
import { seedSampleData } from '@/lib/seed';
import { sanitizeDecimalInput } from '@/lib/inputUtils';

export default function SettingsPage() {
  const hasMounted = useHasMounted();
  const {
    unit,
    capsuleWeight,
    setUnit,
    setCapsuleWeight,
    taperStartDate,
    taperStartGrams,
    weeklyReductionGrams,
    setTaperPlan,
    clearTaperPlan,
  } = usePreferences();
  const [seedStatus, setSeedStatus] = useState<'idle' | 'loading' | 'done'>('idle');
  const [clearStatus, setClearStatus] = useState<'idle' | 'loading' | 'done'>('idle');

  // Local taper form state — pre-filled from current plan values
  const displayDose = (() => {
    if (taperStartGrams === null) return '';
    if (unit === 'capsules' && capsuleWeight > 0) {
      const caps = Math.round((taperStartGrams / capsuleWeight) * 10) / 10;
      return String(caps % 1 === 0 ? Math.round(caps) : caps);
    }
    return String(taperStartGrams);
  })();

  const displayReduction = (() => {
    if (unit === 'capsules' && capsuleWeight > 0) {
      const caps = Math.round((weeklyReductionGrams / capsuleWeight) * 10) / 10;
      return String(caps % 1 === 0 ? Math.round(caps) : caps);
    }
    return String(weeklyReductionGrams);
  })();

  const [doseText, setDoseText] = useState<string>(displayDose);
  const [reductionText, setReductionText] = useState<string>(displayReduction);
  const [capsuleWeightText, setCapsuleWeightText] = useState(String(capsuleWeight));

  function handleSaveTaperPlan() {
    const doseGrams =
      unit === 'capsules'
        ? parseFloat(doseText) * capsuleWeight
        : parseFloat(doseText);
    const reductionGrams =
      unit === 'capsules'
        ? parseFloat(reductionText) * capsuleWeight
        : parseFloat(reductionText);

    if (isNaN(doseGrams) || doseGrams <= 0) return;
    if (isNaN(reductionGrams) || reductionGrams <= 0) return;

    const today = new Date();
    const todayStr = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0'),
    ].join('-');

    setTaperPlan(todayStr, Math.round(doseGrams * 10) / 10, Math.round(reductionGrams * 10) / 10);
  }

  async function handleSeed() {
    setSeedStatus('loading');
    await seedSampleData();
    setSeedStatus('done');
    setTimeout(() => window.location.reload(), 1000);
  }

  async function handleClear() {
    setClearStatus('loading');
    await db.doses.clear();
    await db.cravings.clear();
    setClearStatus('done');
    setTimeout(() => window.location.reload(), 1000);
  }

  if (!hasMounted) {
    // Prevent hydration mismatch — render skeleton until mounted
    return (
      <main className="flex min-h-screen flex-col items-center bg-white px-6 py-12">
        <div className="w-full max-w-md sm:max-w-lg">
          <div className="h-8 w-24 animate-pulse rounded bg-stone-200" />
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center bg-white px-6 py-12">
      <div className="w-full max-w-md">
        <h1 className="mb-8 text-2xl font-semibold text-stone-900">Settings</h1>

        {/* Unit toggle */}
        <section className="mb-8">
          <h2 className="mb-3 text-sm font-medium uppercase tracking-wider text-teal-700">
            Preferred unit
          </h2>
          <div className="flex gap-3">
            <button
              onClick={() => setUnit('grams')}
              className={`flex-1 rounded-lg border-2 py-3 text-sm font-medium transition-colors ${
                unit === 'grams'
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-stone-200 bg-white text-stone-700 hover:border-teal-400'
              }`}
            >
              Grams
            </button>
            <button
              onClick={() => setUnit('capsules')}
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
          <section className="mb-8">
            <h2 className="mb-3 text-sm font-medium uppercase tracking-wider text-teal-700">
              Grams per capsule
            </h2>
            <div className="flex items-center gap-3">
              <input
                type="text"
                inputMode="decimal"
                value={capsuleWeightText}
                onChange={(e) => {
                  const sanitized = sanitizeDecimalInput(e.target.value);
                  setCapsuleWeightText(sanitized);
                  const val = parseFloat(sanitized);
                  if (!isNaN(val) && val > 0) {
                    setCapsuleWeight(val);
                  }
                }}
                className="w-28 rounded-lg border-2 border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 focus:border-teal-600 focus:outline-none"
              />
              <span className="text-sm text-teal-600">g / capsule</span>
            </div>
            <p className="mt-2 text-xs text-teal-500">
              Typical capsule weight is 0.5g. Adjust to match your capsules.
            </p>
          </section>
        )}

        {/* Taper Plan */}
        <section className="mb-8">
          <h2 className="mb-3 text-sm font-medium uppercase tracking-wider text-teal-700">
            Taper Plan
          </h2>
          <div className="flex flex-col gap-4">
            <div>
              <label className="mb-1 block text-sm text-stone-600">
                Current daily dose ({unit === 'capsules' ? 'capsules' : 'grams'})
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={doseText}
                onChange={(e) => setDoseText(sanitizeDecimalInput(e.target.value))}
                placeholder={unit === 'capsules' ? 'e.g. 16' : 'e.g. 8'}
                className="w-full rounded-lg border-2 border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-stone-600">
                Weekly reduction ({unit === 'capsules' ? 'capsules' : 'grams'})
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={reductionText}
                onChange={(e) => setReductionText(sanitizeDecimalInput(e.target.value))}
                placeholder={unit === 'capsules' ? 'e.g. 1' : 'e.g. 0.5'}
                className="w-full rounded-lg border-2 border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 focus:border-teal-600 focus:outline-none"
              />
            </div>
            <button
              onClick={handleSaveTaperPlan}
              className="w-full rounded-lg bg-teal-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-teal-700"
            >
              Save Plan
            </button>
            <p className="text-xs text-stone-400">
              Saving will restart your plan from today.
            </p>
            {taperStartDate !== null && (
              <button
                onClick={() => {
                  clearTaperPlan();
                  setDoseText('');
                  setReductionText('0.5');
                }}
                className="text-sm text-stone-500 hover:text-stone-700 transition-colors"
              >
                Clear Plan
              </button>
            )}
          </div>
        </section>

        <p className="text-xs text-stone-500">
          All settings are stored locally on your device.
        </p>

        {/* Developer Tools */}
        <section className="mt-12 border-t border-stone-200 pt-8">
          <h2 className="mb-3 text-sm font-medium uppercase tracking-wider text-teal-700">
            Developer Tools
          </h2>
          <div className="flex flex-col gap-3">
            <button
              onClick={handleSeed}
              disabled={seedStatus === 'loading' || seedStatus === 'done'}
              className="w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-60"
            >
              {seedStatus === 'loading'
                ? 'Seeding...'
                : seedStatus === 'done'
                ? 'Done! Reload to see data.'
                : 'Seed Sample Data'}
            </button>
            <button
              onClick={handleClear}
              disabled={clearStatus === 'loading' || clearStatus === 'done'}
              className="w-full rounded-lg bg-red-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-60"
            >
              {clearStatus === 'loading'
                ? 'Clearing...'
                : clearStatus === 'done'
                ? 'Done! Reloading...'
                : 'Clear All Data'}
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
