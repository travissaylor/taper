'use client';

import type { Insight } from '@/lib/insightEngine';

interface InsightCardProps {
  insight: Insight;
}

export function InsightCard({ insight }: InsightCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-4">
      <p className="font-medium text-stone-900 mb-1">{insight.headline}</p>
      <p className="text-stone-600 text-sm mb-2">{insight.detail}</p>
      {insight.dataPoints && (
        <p className="text-teal-600 font-semibold text-sm">{insight.dataPoints}</p>
      )}
    </div>
  );
}
