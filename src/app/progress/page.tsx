'use client';

import { useProgressData } from '@/hooks/useProgressData';
import { useFirstDoseDelay } from '@/hooks/useFirstDoseDelay';
import { useCravingResistance } from '@/hooks/useCravingResistance';
import { computeInsights } from '@/lib/insightEngine';
import { ConsumptionChart } from '@/components/ConsumptionChart';
import { DoseDelayChart } from '@/components/DoseDelayChart';
import { ResistanceCard } from '@/components/ResistanceCard';
import { InsightCard } from '@/components/InsightCard';
import { TaperChart } from '@/components/TaperChart';
import { usePreferences } from '@/lib/store';
import { useHasMounted } from '@/hooks/useHasMounted';

export default function ProgressPage() {
  const dailyGrams = useProgressData(14);
  const firstDoses = useFirstDoseDelay(14);
  const resistanceStats = useCravingResistance(14);
  const hasMounted = useHasMounted();
  const taperStartGrams = usePreferences((s) => s.taperStartGrams);

  // Loading state: any hook returning undefined means data not yet ready
  if (dailyGrams === undefined || firstDoses === undefined || resistanceStats === undefined) {
    return (
      <main className="min-h-screen bg-stone-50 px-4 pt-6 pb-24">
        <h1 className="text-xl font-semibold text-stone-900 mb-6">Progress</h1>
        <p className="text-stone-500 text-sm">Loading...</p>
      </main>
    );
  }

  const hasEnoughData = dailyGrams.length >= 7;
  const insights = hasEnoughData
    ? computeInsights(dailyGrams, firstDoses, resistanceStats.cravingsLogged, resistanceStats.dosesLogged)
    : [];

  return (
    <main className="min-h-screen bg-stone-50 px-4 pt-6 pb-24">
      <h1 className="text-xl font-semibold text-stone-900 mb-6">Progress</h1>

      <div className="flex flex-col gap-6">
        {/* Daily Consumption */}
        <section>
          <h2 className="text-sm font-medium text-stone-500 uppercase tracking-wide mb-3">
            Daily Consumption
          </h2>
          {dailyGrams.length > 0 ? (
            <div className="bg-white rounded-lg border border-stone-200 p-4">
              <ConsumptionChart data={dailyGrams} targetGrams={null} />
            </div>
          ) : (
            <div className="bg-white rounded-lg border border-stone-200 p-4">
              <p className="text-stone-500 text-sm text-center py-4">
                Your trends will appear here after you log your first dose
              </p>
            </div>
          )}
        </section>

        {/* Taper Progress */}
        {hasMounted && (
          <section>
            <h2 className="text-sm font-medium text-stone-500 uppercase tracking-wide mb-3">
              Taper Progress
            </h2>
            {taperStartGrams !== null ? (
              <div className="bg-white rounded-lg border border-stone-200 p-4">
                <TaperChart />
              </div>
            ) : (
              <div className="bg-white rounded-lg border border-stone-200 p-4">
                <p className="text-stone-500 text-sm text-center py-4">
                  Set up a taper plan in Settings to see your progress here
                </p>
              </div>
            )}
          </section>
        )}

        {/* First Dose Timing */}
        <section>
          <h2 className="text-sm font-medium text-stone-500 uppercase tracking-wide mb-3">
            First Dose Timing
          </h2>
          {firstDoses.length > 0 ? (
            <div className="bg-white rounded-lg border border-stone-200 p-4">
              <DoseDelayChart data={firstDoses} />
            </div>
          ) : (
            <div className="bg-white rounded-lg border border-stone-200 p-4">
              <p className="text-stone-500 text-sm text-center py-4">
                Your trends will appear here after a few days of logging
              </p>
            </div>
          )}
        </section>

        {/* Craving Resistance */}
        <section>
          <h2 className="text-sm font-medium text-stone-500 uppercase tracking-wide mb-3">
            Craving Resistance
          </h2>
          <ResistanceCard stats={resistanceStats} />
        </section>

        {/* Insights */}
        <section>
          <h2 className="text-sm font-medium text-stone-500 uppercase tracking-wide mb-3">
            Insights
          </h2>
          {!hasEnoughData ? (
            <div className="bg-white rounded-lg border border-stone-200 p-4">
              <p className="text-stone-500 text-sm text-center py-2">
                Keep logging for a few more days to see your trends
              </p>
            </div>
          ) : insights.length === 0 ? (
            <p className="text-stone-500 text-sm">No new insights yet</p>
          ) : (
            <div className="flex flex-col gap-3">
              {insights.map((insight) => (
                <InsightCard key={insight.id} insight={insight} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
