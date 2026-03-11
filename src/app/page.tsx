'use client';

import { useState } from 'react';
import { db } from '@/lib/db';
import { usePreferences } from '@/lib/store';
import { useHasMounted } from '@/hooks/useHasMounted';
import { useTodayStats } from '@/hooks/useTodayStats';
import { SummaryCard } from '@/components/SummaryCard';
import { Timeline } from '@/components/Timeline';
import { DoseModal } from '@/components/DoseModal';
import { CravingToast } from '@/components/CravingToast';

interface CravingToastState {
  id: number;
}

export default function TodayScreen() {
  const [showDoseModal, setShowDoseModal] = useState(false);
  const [cravingToastState, setCravingToastState] = useState<CravingToastState | null>(null);
  const [isSavingCraving, setIsSavingCraving] = useState(false);

  const stats = useTodayStats();
  const unit = usePreferences((s) => s.unit);
  const hasMounted = useHasMounted();

  async function handleLogCraving() {
    if (isSavingCraving) return;
    setIsSavingCraving(true);
    try {
      const id = await db.cravings.add({ timestamp: new Date().toISOString() });
      setCravingToastState({ id: id as number });
    } catch {
      // Silently fail — craving logging is low-stakes
    } finally {
      setIsSavingCraving(false);
    }
  }

  // Avoid hydration mismatch for unit display from persisted Zustand state
  const displayUnit = hasMounted ? unit : 'grams';

  // True when DB has loaded but user has no doses today and no doses ever recorded
  const isEmpty = stats !== undefined && stats.doseCount === 0 && stats.doses.length === 0;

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
              onClick={() => setShowDoseModal(true)}
              className="px-8 py-4 rounded-xl bg-teal-600 text-white font-semibold text-base active:bg-teal-700 active:scale-[0.97] transition-all duration-100"
            >
              Log Dose
            </button>
          </div>
        ) : (
          <SummaryCard
            totalAmount={stats.totalAmount}
            unit={displayUnit}
            doseCount={stats.doseCount}
            lastDoseTimestamp={stats.lastDoseTimestamp}
          />
        )}

        {/* Action buttons — only show when data is loaded and not in empty state */}
        {stats !== undefined && !isEmpty && (
          <div className="flex gap-3 animate-fade-up stagger-2">
            <button
              onClick={() => setShowDoseModal(true)}
              className="flex-1 py-4 rounded-xl bg-teal-600 text-white font-semibold text-base active:bg-teal-700 active:scale-[0.97] transition-all duration-100"
            >
              Log Dose
            </button>
            <button
              onClick={handleLogCraving}
              disabled={isSavingCraving}
              className="flex-1 py-4 rounded-xl bg-white text-stone-700 font-semibold text-base border-2 border-stone-300 active:bg-stone-50 active:scale-[0.97] transition-all duration-100 disabled:opacity-40"
            >
              Log Craving
            </button>
          </div>
        )}

        {/* Timeline */}
        {stats !== undefined && !isEmpty ? (
          <Timeline doses={stats.doses} cravings={stats.cravings} />
        ) : stats === undefined ? (
          <div className="flex flex-col gap-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 bg-white rounded-xl animate-pulse border border-gray-100" />
            ))}
          </div>
        ) : null}
      </div>

      {/* Overlays */}
      {showDoseModal && (
        <DoseModal
          onClose={() => setShowDoseModal(false)}
          onLogCraving={() => {
            setShowDoseModal(false);
            handleLogCraving();
          }}
        />
      )}

      {cravingToastState && (
        <CravingToast
          cravingId={cravingToastState.id}
          onDismiss={() => setCravingToastState(null)}
        />
      )}
    </main>
  );
}
