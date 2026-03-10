'use client';

import { useState } from 'react';
import { db } from '@/lib/db';
import { usePreferences } from '@/lib/store';
import { useHasMounted } from '@/hooks/useHasMounted';
import { useTodayStats } from '@/hooks/useTodayStats';
import { useMilestones } from '@/hooks/useMilestones';
import { SummaryCard } from '@/components/SummaryCard';
import { BaselineBanner } from '@/components/BaselineBanner';
import { Timeline } from '@/components/Timeline';
import { MilestoneCard } from '@/components/MilestoneCard';
import { DoseModal } from '@/components/DoseModal';
import { CravingToast } from '@/components/CravingToast';
import { evaluateMilestones } from '@/lib/milestoneEngine';
import { useBaselineStats } from '@/hooks/useBaselineStats';

interface CravingToastState {
  id: number;
}

export default function TodayScreen() {
  const [showDoseModal, setShowDoseModal] = useState(false);
  const [cravingToastState, setCravingToastState] = useState<CravingToastState | null>(null);
  const [isSavingCraving, setIsSavingCraving] = useState(false);

  const stats = useTodayStats();
  const baselineStats = useBaselineStats();
  const milestones = useMilestones();
  const unit = usePreferences((s) => s.unit);
  const onboardingPhase = usePreferences((s) => s.onboardingPhase);
  const dailyAmountGoalGrams = usePreferences((s) => s.dailyAmountGoalGrams);
  const dailyDoseCountGoal = usePreferences((s) => s.dailyDoseCountGoal);
  const firstDoseHourGoal = usePreferences((s) => s.firstDoseHourGoal);
  const hasMounted = useHasMounted();

  // Show baseline banner when user is in baseline phase (SSR-safe)
  const isBaseline = hasMounted && onboardingPhase === 'baseline';

  async function handleLogCraving() {
    if (isSavingCraving) return;
    setIsSavingCraving(true);
    try {
      const id = await db.cravings.add({ timestamp: new Date().toISOString() });
      await evaluateMilestones();
      setCravingToastState({ id: id as number });
    } catch {
      // Silently fail — craving logging is low-stakes
    } finally {
      setIsSavingCraving(false);
    }
  }

  // Avoid hydration mismatch for unit display from persisted Zustand state
  const displayUnit = hasMounted ? unit : 'grams';

  return (
    <main className="bg-green-50 min-h-screen">
      <div className="max-w-md sm:max-w-lg mx-auto px-4 py-6 flex flex-col gap-6">
        {/* Summary card / Baseline banner */}
        {isBaseline ? (
          <BaselineBanner
            dayCount={baselineStats?.dayCount ?? 0}
            totalAmount={stats?.totalAmount ?? 0}
            unit={displayUnit}
          />
        ) : stats ? (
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

        {/* Goals summary — only after onboarding complete and at least one goal set */}
        {hasMounted && onboardingPhase === 'complete' && (
          dailyAmountGoalGrams !== null || dailyDoseCountGoal !== null || firstDoseHourGoal !== null
        ) && (
          <div className="bg-white rounded-2xl shadow-sm border border-green-100 p-6">
            <p className="text-sm font-semibold text-green-700 mb-2">Your goals</p>
            <div className="flex flex-col gap-1">
              {dailyAmountGoalGrams !== null && (
                <p className="text-xs text-green-700">Less than {dailyAmountGoalGrams}g daily</p>
              )}
              {dailyDoseCountGoal !== null && (
                <p className="text-xs text-gray-600">Fewer than {dailyDoseCountGoal} doses daily</p>
              )}
              {firstDoseHourGoal !== null && (
                <p className="text-xs text-gray-600">Wait until {firstDoseHourGoal === 0 ? '12:00 AM' : firstDoseHourGoal < 12 ? `${firstDoseHourGoal}:00 AM` : firstDoseHourGoal === 12 ? '12:00 PM' : `${firstDoseHourGoal - 12}:00 PM`}</p>
              )}
            </div>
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
            disabled={isSavingCraving}
            className="flex-1 py-4 rounded-xl bg-white text-green-700 font-semibold text-base border-2 border-green-600 active:bg-green-50 transition-colors disabled:opacity-40"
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

        {/* Milestones — only after onboarding complete and at least one earned */}
        {hasMounted && onboardingPhase === 'complete' && milestones && milestones.length > 0 && (
          <div className="flex flex-col gap-2">
            <h2 className="text-lg font-semibold text-green-800">Milestones</h2>
            {milestones.map((m) => (
              <MilestoneCard key={m.id} milestone={m} />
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
