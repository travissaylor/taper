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

  const stats = useTodayStats();
  const unit = usePreferences((s) => s.unit);
  const hasMounted = useHasMounted();

  async function handleLogCraving() {
    const id = await db.cravings.add({ timestamp: new Date().toISOString() });
    setCravingToastState({ id: id as number });
  }

  // Avoid hydration mismatch for unit display from persisted Zustand state
  const displayUnit = hasMounted ? unit : 'grams';

  return (
    <main className="bg-green-50 min-h-screen">
      <div className="max-w-md mx-auto px-4 py-6 flex flex-col gap-6">
        {/* Summary card */}
        {stats ? (
          <SummaryCard
            totalAmount={stats.totalAmount}
            unit={displayUnit}
            doseCount={stats.doseCount}
            lastDoseTimestamp={stats.lastDoseTimestamp}
          />
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-green-100 p-6 animate-pulse">
            <div className="h-10 bg-green-100 rounded mb-3 w-32" />
            <div className="h-4 bg-green-50 rounded w-48 mb-4" />
            <div className="h-4 bg-green-50 rounded w-full" />
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-3">
          <button
            onClick={() => setShowDoseModal(true)}
            className="flex-1 py-4 rounded-xl bg-green-600 text-white font-semibold text-base active:bg-green-700 transition-colors"
          >
            Log Dose
          </button>
          <button
            onClick={handleLogCraving}
            className="flex-1 py-4 rounded-xl bg-white text-green-700 font-semibold text-base border-2 border-green-600 active:bg-green-50 transition-colors"
          >
            Log Craving
          </button>
        </div>

        {/* Timeline */}
        {stats ? (
          <Timeline doses={stats.doses} cravings={stats.cravings} />
        ) : (
          <div className="flex flex-col gap-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 bg-white rounded-xl animate-pulse border border-gray-100" />
            ))}
          </div>
        )}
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
