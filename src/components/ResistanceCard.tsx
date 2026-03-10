'use client';

import type { ResistanceStats } from '@/lib/insightEngine';

interface ResistanceCardProps {
  stats: ResistanceStats;
}

export function ResistanceCard({ stats }: ResistanceCardProps) {
  const ratePercent = Math.round(stats.resistanceRate * 100);

  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-4">
      <div className="flex items-center gap-4 mb-3">
        <span className="text-3xl font-bold text-teal-600">
          {ratePercent}%
        </span>
        <span className="text-sm text-stone-500">resistance rate</span>
      </div>
      <p className="text-stone-700 text-sm mb-3">{stats.framing}</p>
      <div className="flex gap-4 text-xs text-stone-400">
        <span>{stats.cravingsLogged} craving{stats.cravingsLogged === 1 ? '' : 's'} logged</span>
        <span>{stats.dosesLogged} dose{stats.dosesLogged === 1 ? '' : 's'} logged</span>
      </div>
    </div>
  );
}
