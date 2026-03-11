'use client';

import { useState } from 'react';
import { usePreferences } from '@/lib/store';
import { useHasMounted } from '@/hooks/useHasMounted';
import { useTodayStats } from '@/hooks/useTodayStats';
import { SummaryCard } from '@/components/SummaryCard';
import { EntryCard } from '@/components/EntryCard';
import { DoseDrawer } from '@/components/DoseDrawer';
import { CravingDrawer } from '@/components/CravingDrawer';
import { TaperSetupScreen } from '@/components/TaperSetupScreen';
import { computeDailyTarget, computeDaysRemaining } from '@/lib/taperCalc';
import type { TaperPlan } from '@/lib/taperCalc';
import type { Dose, Craving } from '@/lib/db';

export default function TodayScreen() {
  const [doseDrawerOpen, setDoseDrawerOpen] = useState(false);
  const [cravingDrawerOpen, setCravingDrawerOpen] = useState(false);
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const stats = useTodayStats();
  const unit = usePreferences((s) => s.unit);
  const capsuleWeight = usePreferences((s) => s.capsuleWeight);
  const setUnit = usePreferences((s) => s.setUnit);
  const taperStartDate = usePreferences((s) => s.taperStartDate);
  const taperStartGrams = usePreferences((s) => s.taperStartGrams);
  const weeklyReductionGrams = usePreferences((s) => s.weeklyReductionGrams);
  const taperSetupDismissed = usePreferences((s) => s.taperSetupDismissed);
  const hasMounted = useHasMounted();

  // Avoid hydration mismatch for unit display from persisted Zustand state
  const displayUnit = hasMounted ? unit : 'grams';

  // Setup gate: only show after mount to avoid hydration mismatch
  const showSetupScreen = hasMounted && taperStartGrams === null && !taperSetupDismissed;

  // Compute today's date as YYYY-MM-DD
  const todayDate = (() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  })();

  // Build taper plan object when all three fields are non-null
  const taperPlan: TaperPlan | null =
    taperStartDate !== null && taperStartGrams !== null
      ? { taperStartDate, taperStartGrams, weeklyReductionGrams }
      : null;

  const dailyTargetGrams = taperPlan ? computeDailyTarget(taperPlan, todayDate) : null;
  const daysRemaining = taperPlan ? computeDaysRemaining(taperPlan, todayDate) : null;

  // Convert daily target to display unit
  const dailyTargetDisplay =
    dailyTargetGrams !== null
      ? displayUnit === 'capsules' && capsuleWeight > 0
        ? `${Math.round((dailyTargetGrams / capsuleWeight) * 10) / 10} caps`
        : `${dailyTargetGrams}g`
      : null;

  // True when DB has loaded but user has no doses today and no doses ever recorded
  const isEmpty = stats !== undefined && stats.doseCount === 0 && stats.doses.length === 0;

  type EntryItem = { kind: 'dose'; entry: Dose } | { kind: 'craving'; entry: Craving };
  const entries: EntryItem[] = stats
    ? [
        ...stats.doses.map((d): EntryItem => ({ kind: 'dose', entry: d })),
        ...stats.cravings.map((c): EntryItem => ({ kind: 'craving', entry: c })),
      ].sort((a, b) => b.entry.timestamp.localeCompare(a.entry.timestamp))
    : [];

  // Show setup screen before any other content when no plan exists
  if (showSetupScreen) {
    return <TaperSetupScreen />;
  }

  return (
    <main className="bg-white min-h-screen">
      <div className="max-w-md sm:max-w-lg mx-auto px-4 py-6 flex flex-col gap-6">
        {/* Summary card, empty state, or loading skeleton */}
        {stats === undefined ? (
          /* Loading skeleton */
          <div className="bg-white rounded-lg border border-stone-200 p-6 animate-pulse">
            <div className="h-10 bg-stone-100 rounded mb-3 w-32" />
            <div className="h-4 bg-stone-50 rounded w-48 mb-4" />
            <div className="h-4 bg-stone-50 rounded w-full" />
          </div>
        ) : isEmpty ? (
          /* Zero entries — show empty state with prominent log button */
          <div className="bg-white rounded-lg border border-stone-200 p-8 flex flex-col items-center gap-4 text-center">
            <p className="text-stone-500 text-base">Log your first dose to get started</p>
            <button
              onClick={() => setDoseDrawerOpen(true)}
              className="px-8 py-4 rounded-lg bg-teal-600 text-white font-semibold text-base active:bg-teal-700 active:scale-[0.97] transition-all duration-100"
            >
              Log Dose
            </button>
          </div>
        ) : (
          <SummaryCard
            totalGrams={stats.totalGrams}
            unit={displayUnit}
            capsuleWeight={capsuleWeight}
            doseCount={stats.doseCount}
            lastDoseTimestamp={stats.lastDoseTimestamp}
            onToggleUnit={() => setUnit(displayUnit === 'grams' ? 'capsules' : 'grams')}
          />
        )}

        {/* Taper info — show when plan exists and data is loaded */}
        {stats !== undefined && !isEmpty && taperPlan !== null && dailyTargetDisplay !== null && daysRemaining !== null && (
          <div className="flex gap-4 text-sm text-stone-600">
            <span>Today&apos;s target: <span className="font-medium text-teal-700">{dailyTargetDisplay}</span></span>
            <span>
              {daysRemaining === 0
                ? 'Plan complete'
                : <><span className="font-medium text-stone-700">{daysRemaining}</span> days remaining</>}
            </span>
          </div>
        )}

        {/* Action buttons — only show when data is loaded and not in empty state */}
        {stats !== undefined && !isEmpty && (
          <div className="flex gap-3 animate-fade-up stagger-2">
            <button
              onClick={() => setDoseDrawerOpen(true)}
              className="flex-1 py-4 rounded-lg bg-teal-600 text-white font-semibold text-base active:bg-teal-700 active:scale-[0.97] transition-all duration-100"
            >
              Log Dose
            </button>
            <button
              onClick={() => setCravingDrawerOpen(true)}
              className="flex-1 py-4 rounded-lg bg-white text-stone-700 font-semibold text-base border-2 border-stone-300 active:bg-stone-50 active:scale-[0.97] transition-all duration-100"
            >
              Log Craving
            </button>
          </div>
        )}

        {/* Entry list */}
        {stats !== undefined && !isEmpty ? (
          entries.length === 0 ? (
            <div className="text-center py-12 animate-fade-up">
              <div className="text-3xl mb-3 opacity-30">&#9675;</div>
              <p className="text-teal-600 text-sm font-medium">Your day is a clean slate</p>
              <p className="text-stone-500 text-xs mt-1">Tap a button below when you&apos;re ready</p>
            </div>
          ) : (
            <div className="flex flex-col gap-2 animate-fade-up stagger-3">
              {entries.map((item) => {
                const key = `${item.kind}-${item.entry.id}`;
                return (
                  <EntryCard
                    key={key}
                    entry={item.entry}
                    kind={item.kind}
                    isExpanded={expandedKey === key}
                    onExpand={() => setExpandedKey(key)}
                    onCollapse={() => setExpandedKey(null)}
                  />
                );
              })}
            </div>
          )
        ) : stats === undefined ? (
          <div className="flex flex-col gap-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 bg-white rounded-lg animate-pulse border border-gray-100" />
            ))}
          </div>
        ) : null}
      </div>

      {/* Drawers */}
      <DoseDrawer
        open={doseDrawerOpen}
        onOpenChange={setDoseDrawerOpen}
        onLogCraving={() => {
          setDoseDrawerOpen(false);
          setCravingDrawerOpen(true);
        }}
      />
      <CravingDrawer
        open={cravingDrawerOpen}
        onOpenChange={setCravingDrawerOpen}
      />
    </main>
  );
}
