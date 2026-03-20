'use client';

import { useState } from 'react';
import { Pill, Bell, TrendingDown } from 'lucide-react';
import { usePreferences } from '@/lib/store';
import { useHasMounted } from '@/hooks/useHasMounted';
import { UnitToggle } from '@/components/UnitToggle';
import { TaperSetupScreen } from '@/components/TaperSetupScreen';
import { sanitizeDecimalInput } from '@/lib/inputUtils';

function getPaceLabel(weeklyReductionGrams: number): { label: string; suffix: string; percent: number } {
  if (weeklyReductionGrams < 0.5) {
    return { label: 'Gentle', suffix: 'Sustainable', percent: 33 };
  }
  if (weeklyReductionGrams <= 1.5) {
    return { label: 'Moderate', suffix: 'Sustainable', percent: 66 };
  }
  return { label: 'Aggressive', suffix: 'Challenging', percent: 100 };
}

export default function SettingsPage() {
  const hasMounted = useHasMounted();
  const capsuleWeight = usePreferences((s) => s.capsuleWeight);
  const setCapsuleWeight = usePreferences((s) => s.setCapsuleWeight);
  const taperStartDate = usePreferences((s) => s.taperStartDate);
  const weeklyReductionGrams = usePreferences((s) => s.weeklyReductionGrams);

  const [capsuleWeightText, setCapsuleWeightText] = useState(String(capsuleWeight));
  const [notificationsOn, setNotificationsOn] = useState(false);
  const [showSetup, setShowSetup] = useState(false);
  const [showExportToast, setShowExportToast] = useState(false);

  if (!hasMounted) {
    return (
      <main className="min-h-screen bg-background px-6 pt-8 pb-32">
        <div className="mx-auto max-w-lg">
          <div className="h-12 w-40 animate-pulse rounded bg-surface-container" />
        </div>
      </main>
    );
  }

  if (showSetup) {
    return <TaperSetupScreen editing onClose={() => setShowSetup(false)} />;
  }

  const pace = getPaceLabel(weeklyReductionGrams);

  return (
    <main className="min-h-screen bg-background px-6 pt-8 pb-32">
      <div className="mx-auto max-w-lg space-y-6">
        {/* Hero */}
        <section className="mb-2">
          <h1 className="font-headline text-[3.5rem] font-bold leading-[1.1] tracking-[-0.02em] text-on-background">
            Settings
          </h1>
          <p className="mt-2 max-w-xs font-body text-on-surface-variant">
            Configure your sanctuary and refine your journey at your own pace.
          </p>
        </section>

        {/* Dose Calibration */}
        <section className="relative overflow-hidden rounded-[2rem] bg-surface-container-low p-8">
          <div className="flex items-center gap-2 mb-5">
            <Pill className="h-5 w-5 text-primary" />
            <h2 className="font-headline font-bold text-lg text-on-surface">Dose Calibration</h2>
          </div>

          <label className="block text-[11px] font-medium uppercase tracking-wide text-on-surface-variant mb-2 font-body">
            Amount per capsule
          </label>
          <div className="relative mb-5">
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
              className="w-full rounded-xl bg-surface-container-highest py-4 px-6 pr-12 font-headline text-2xl font-bold text-on-surface focus:bg-surface-container-lowest focus:outline-none transition-colors"
            />
            <span className="absolute right-6 top-1/2 -translate-y-1/2 text-on-surface-variant font-body text-sm">g</span>
          </div>

          <UnitToggle />

          {/* Decorative blur orb */}
          <div className="absolute -right-12 -bottom-12 w-48 h-48 bg-primary-container/20 rounded-full blur-3xl pointer-events-none" />
        </section>

        {/* Mindful Prompts */}
        <section className="rounded-[2rem] bg-surface-container p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-secondary" />
              <h2 className="font-headline font-bold text-on-surface">Mindful Prompts</h2>
            </div>
            {/* Master toggle */}
            <button
              onClick={() => setNotificationsOn(!notificationsOn)}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                notificationsOn ? 'bg-primary-container' : 'bg-surface-container-highest'
              }`}
              aria-label="Toggle notifications"
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  notificationsOn ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          {/* Daily Log Reminder */}
          <div className="rounded-xl bg-surface-container-lowest/50 p-4 mb-3">
            <div className="flex items-center justify-between">
              <span className="font-body text-sm font-medium text-on-surface-variant">Daily Log Reminder</span>
              <span className="text-primary text-xs font-bold font-body">09:00 AM</span>
            </div>
          </div>

          {/* Weekly Progress Report */}
          <div className="rounded-xl bg-surface-container-lowest/50 p-4 opacity-60">
            <div className="flex items-center justify-between">
              <span className="font-body text-sm font-medium text-on-surface-variant">Weekly Progress Report</span>
              <div className={`relative w-10 h-5 rounded-full bg-surface-container-highest`}>
                <span className="absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow" />
              </div>
            </div>
          </div>
        </section>

        {/* Taper Strategy */}
        <section className="rounded-[2rem] bg-surface-container p-6">
          <div className="flex items-center gap-2 mb-5">
            <TrendingDown className="h-5 w-5 text-tertiary" />
            <h2 className="font-headline font-bold text-on-surface">Taper Strategy</h2>
          </div>

          {taperStartDate !== null ? (
            <>
              {/* Reduction Intensity */}
              <div className="mb-4">
                <p className="text-[11px] font-bold uppercase tracking-wide text-on-surface-variant font-body">
                  Reduction Intensity
                </p>
                <p className="text-[11px] font-bold text-primary font-body mt-0.5">
                  {pace.label} — {pace.suffix}
                </p>
                <div className="mt-2 h-1.5 rounded-full bg-surface-container-highest">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${pace.percent}%` }}
                  />
                </div>
              </div>

              <button
                onClick={() => setShowSetup(true)}
                className="w-full mt-2 py-3 rounded-xl bg-surface-container-highest text-on-surface font-semibold text-sm hover:bg-surface-container-high transition-colors"
              >
                Edit Plan Details
              </button>
            </>
          ) : (
            <button
              onClick={() => setShowSetup(true)}
              className="w-full py-3 rounded-xl bg-primary text-on-primary font-semibold text-sm hover:opacity-90 transition-opacity"
            >
              Create Your Taper Plan
            </button>
          )}
        </section>

        {/* Export */}
        <section className="rounded-[2rem] bg-primary text-on-primary p-8">
          <div className="md:flex md:items-center md:justify-between md:gap-6">
            <div className="mb-4 md:mb-0">
              <h2 className="font-headline font-bold text-xl">Backup your journey</h2>
              <p className="text-on-primary/70 text-sm mt-1">
                Export your log history as a PDF for medical consultation or personal archiving.
              </p>
            </div>
            <button
              onClick={() => {
                setShowExportToast(true);
                setTimeout(() => setShowExportToast(false), 3000);
              }}
              className="rounded-xl bg-primary-container text-on-primary-container px-8 py-4 font-bold hover:opacity-90 active:scale-95 transition-all whitespace-nowrap"
            >
              Export Data
            </button>
          </div>
        </section>
      </div>

      {/* Export toast */}
      {showExportToast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 rounded-xl bg-on-background text-background px-6 py-3 text-sm font-medium shadow-lg animate-in fade-in slide-in-from-bottom-4">
          PDF export coming soon
        </div>
      )}
    </main>
  );
}
