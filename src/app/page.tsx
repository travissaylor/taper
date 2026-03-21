'use client';

import { useState, useCallback } from 'react';
import { Sun, Clock, Moon, Info, Pill } from 'lucide-react';
import { db } from '@/lib/db';
import { usePreferences } from '@/lib/store';
import { useHasMounted } from '@/hooks/useHasMounted';
import { useTodayStats } from '@/hooks/useTodayStats';
import { TaperSetupScreen } from '@/components/TaperSetupScreen';
import { UnitToggle } from '@/components/UnitToggle';
import { sanitizeDecimalInput } from '@/lib/inputUtils';
import { computeDailyTarget } from '@/lib/taperCalc';
import type { TaperPlan } from '@/lib/taperCalc';
import type { Dose } from '@/lib/db';

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase();
}

function getTimeOfDay(iso: string): { label: string; Icon: typeof Sun } {
  const hour = new Date(iso).getHours();
  if (hour < 12) return { label: 'Morning Dose', Icon: Sun };
  if (hour < 17) return { label: 'Afternoon Dose', Icon: Clock };
  return { label: 'Evening Dose', Icon: Moon };
}

function getTodayDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function LogScreen() {
  const [input, setInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [showSetup, setShowSetup] = useState(false);

  const stats = useTodayStats();
  const unit = usePreferences((s) => s.unit);
  const capsuleWeight = usePreferences((s) => s.capsuleWeight);
  const taperStartDate = usePreferences((s) => s.taperStartDate);
  const taperStartGrams = usePreferences((s) => s.taperStartGrams);
  const weeklyReductionGrams = usePreferences((s) => s.weeklyReductionGrams);
  const hasMounted = useHasMounted();

  const displayUnit = hasMounted ? unit : 'grams';
  const unitLabel = displayUnit === 'grams' ? 'g' : 'caps';

  const todayDate = getTodayDate();

  const taperPlan: TaperPlan | null =
    taperStartDate !== null && taperStartGrams !== null
      ? { taperStartDate, taperStartGrams, weeklyReductionGrams }
      : null;

  const dailyTargetGrams = taperPlan ? computeDailyTarget(taperPlan, todayDate) : null;

  // Compute display values
  const totalGrams = stats?.totalGrams ?? 0;
  const doseCount = stats?.doseCount ?? 0;

  const totalDisplay = displayUnit === 'capsules' && capsuleWeight > 0
    ? Math.round((totalGrams / capsuleWeight) * 10) / 10
    : Math.round(totalGrams * 10) / 10;

  const dailyTargetDisplay = dailyTargetGrams !== null
    ? displayUnit === 'capsules' && capsuleWeight > 0
      ? Math.round((dailyTargetGrams / capsuleWeight) * 10) / 10
      : dailyTargetGrams
    : null;

  const adherencePercent = dailyTargetDisplay !== null && dailyTargetDisplay > 0
    ? Math.round((totalDisplay / dailyTargetDisplay) * 100)
    : null;

  const remaining = dailyTargetDisplay !== null
    ? Math.max(0, Math.round((dailyTargetDisplay - totalDisplay) * 10) / 10)
    : null;

  // Quick-log chip values based on unit
  const quickValues = displayUnit === 'grams'
    ? ['0.5', '1.0', '2.0']
    : ['4', '6', '8'];

  // Today's doses sorted reverse chronologically
  const todayDoses: Dose[] = stats?.doses
    ? [...stats.doses].sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    : [];

  const handleSubmit = useCallback(async () => {
    if (isSaving) return;
    const amount = parseFloat(input);
    if (isNaN(amount) || amount <= 0) return;

    setIsSaving(true);
    try {
      const { unit: currentUnit, capsuleWeight: cw } = usePreferences.getState();
      const gramsEquivalent = currentUnit === 'grams' ? amount : amount * cw;

      await db.doses.add({
        amount,
        unit: currentUnit,
        gramsEquivalent,
        timestamp: new Date().toISOString(),
      });

      setInput('');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2000);
    } finally {
      setIsSaving(false);
    }
  }, [input, isSaving]);

  if (showSetup) {
    return <TaperSetupScreen />;
  }

  return (
    <main className="aura-gradient min-h-screen">
      <div className="max-w-md mx-auto pt-24 pb-32 px-6 flex flex-col gap-6">
        {/* Editorial hero */}
        <div className="animate-fade-up">
          <p className="font-body text-[10px] uppercase tracking-widest text-on-surface-variant mb-2">
            Today&apos;s Reflection
          </p>
          <h1 className="font-headline text-5xl font-extrabold tracking-[-0.02em] text-on-background">
            Gentle Progress.
          </h1>
        </div>

        {/* Daily Total card */}
        <div
          className="bg-surface-container-lowest rounded-[2rem] p-8 min-h-[180px] flex flex-col justify-between animate-fade-up stagger-1 cursor-pointer"
          onClick={() => {
            const current = usePreferences.getState().unit;
            usePreferences.getState().setUnit(current === 'grams' ? 'capsules' : 'grams');
          }}
        >
          <div className="flex items-start justify-between">
            <span className="font-body text-xs uppercase tracking-wider text-on-surface-variant">
              Daily Total
            </span>
            <div className="w-10 h-10 rounded-full bg-primary-container/30 flex items-center justify-center">
              <Pill className="w-5 h-5 text-primary" />
            </div>
          </div>
          <div className="mt-auto">
            <div className="flex items-baseline gap-2">
              <span className="font-headline text-6xl font-extrabold text-on-background">
                {hasMounted ? totalDisplay : '–'}
              </span>
              <span className="font-body text-xl text-on-surface-variant">
                {unitLabel}
              </span>
            </div>
            <p className="text-sm text-on-surface-variant mt-1">
              {doseCount} {doseCount === 1 ? 'dose' : 'doses'} logged today
            </p>
          </div>
        </div>

        {/* Plan Adherence card */}
        {hasMounted && taperPlan !== null && dailyTargetDisplay !== null ? (
          <div className="bg-surface-container rounded-[2rem] p-8 animate-fade-up stagger-2">
            <div className="flex items-baseline justify-between mb-4">
              <span className="font-headline text-3xl font-bold text-on-background">
                {adherencePercent}%
              </span>
              <span className="text-sm text-on-surface-variant">
                Limit: {dailyTargetDisplay}{unitLabel}
              </span>
            </div>
            <div className="h-4 rounded-full bg-surface-container-highest overflow-hidden">
              <div
                className="h-full rounded-full bg-secondary transition-all duration-500"
                style={{ width: `${Math.min(100, adherencePercent ?? 0)}%` }}
              />
            </div>
            <div className="flex items-center gap-1.5 mt-4 text-sm text-on-surface-variant">
              <Info className="w-4 h-4 flex-shrink-0" />
              <span>You have {remaining}{unitLabel} remaining for today.</span>
            </div>
          </div>
        ) : hasMounted && taperPlan === null ? (
          <div className="bg-surface-container rounded-[2rem] p-8 animate-fade-up stagger-2">
            <p className="text-on-surface-variant mb-4">No plan configured.</p>
            <button
              onClick={() => setShowSetup(true)}
              className="bg-primary text-on-primary rounded-2xl py-3 px-6 font-bold text-sm hover:bg-primary-dim active:scale-[0.98] transition-all"
            >
              Set Up Your Plan
            </button>
          </div>
        ) : null}

        {/* New Entry section */}
        <div className="bg-surface-container-lowest rounded-[2.5rem] p-8 shadow-ambient animate-fade-up stagger-3">
          <h2 className="font-headline text-2xl font-bold text-center mb-6">New Entry</h2>

          {/* Unit toggle */}
          <div className="mb-6">
            <UnitToggle />
          </div>

          {/* Amount input */}
          <div className="relative mb-6">
            <input
              type="number"
              step="0.1"
              value={input}
              onChange={(e) => setInput(sanitizeDecimalInput(e.target.value))}
              placeholder="0.0"
              className="w-full bg-surface-container-highest rounded-[2rem] py-8 text-center font-headline text-5xl font-extrabold text-primary placeholder:text-on-surface-variant/30 outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-outline-variant/20 transition-all"
            />
            <span className="absolute right-8 top-1/2 -translate-y-1/2 font-body text-lg text-on-surface-variant">
              {unitLabel}
            </span>
          </div>

          {/* Quick-log chips */}
          <div className="flex gap-3 mb-6 justify-center">
            {quickValues.map((val) => (
              <button
                key={val}
                onClick={() => setInput(val)}
                className="bg-surface-variant text-on-surface rounded-full px-6 py-3 text-sm font-medium hover:bg-surface-container-high active:scale-95 transition-all"
              >
                {val}{unitLabel}
              </button>
            ))}
          </div>

          {/* Record Dose button */}
          <button
            onClick={handleSubmit}
            disabled={isSaving || !input || parseFloat(input) <= 0}
            className="w-full bg-primary text-on-primary rounded-2xl py-5 font-bold text-lg shadow-[0_12px_24px_rgba(53,104,86,0.15)] hover:bg-primary-dim active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Record Dose
          </button>
        </div>

        {/* Timeline section */}
        {todayDoses.length > 0 && (
          <div className="animate-fade-up stagger-4">
            <h3 className="font-headline text-xl font-bold mb-6 px-2">Timeline</h3>
            <div className="flex flex-col gap-3">
              {todayDoses.map((dose) => {
                const { label, Icon } = getTimeOfDay(dose.timestamp);
                const doseDisplay = displayUnit === 'capsules' && capsuleWeight > 0
                  ? Math.round((dose.gramsEquivalent / capsuleWeight) * 10) / 10
                  : Math.round(dose.gramsEquivalent * 10) / 10;

                return (
                  <div
                    key={dose.id}
                    className="bg-surface-container-low rounded-3xl p-6 flex items-center gap-4 hover:bg-surface-container-highest transition-colors"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center flex-shrink-0">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-body text-sm font-medium text-on-surface">{label}</p>
                      <p className="font-body text-xs uppercase tracking-wider text-on-surface-variant">
                        {formatTime(dose.timestamp)}
                      </p>
                    </div>
                    <span className="font-headline text-xl font-bold text-primary">
                      {doseDisplay}{unitLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Success toast */}
      {showToast && (
        <div className="fixed bottom-36 left-1/2 -translate-x-1/2 bg-primary text-on-primary px-6 py-3 rounded-full font-medium text-sm shadow-lg animate-scale-in z-50">
          Dose recorded
        </div>
      )}
    </main>
  );
}
