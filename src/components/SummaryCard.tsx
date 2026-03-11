'use client';

import { formatRelativeTime } from '@/lib/dateUtils';
import type { Unit } from '@/lib/store';

interface SummaryCardProps {
  totalGrams: number;
  unit: Unit;
  capsuleWeight: number;
  doseCount: number;
  lastDoseTimestamp: string | null;
  onToggleUnit: () => void;
}

export function SummaryCard({
  totalGrams,
  unit,
  capsuleWeight,
  doseCount,
  lastDoseTimestamp,
  onToggleUnit,
}: SummaryCardProps) {
  const displayTotal = unit === 'grams'
    ? totalGrams.toFixed(1)
    : String(Math.round(totalGrams / capsuleWeight));
  const unitLabel = unit === 'grams' ? 'g' : 'capsules';
  const timeSinceLabel = lastDoseTimestamp
    ? formatRelativeTime(lastDoseTimestamp)
    : 'No doses yet';

  return (
    <div className="bg-white rounded-lg border border-stone-200 p-6 animate-fade-up">
      {/* Running total — tap to toggle units */}
      <button onClick={onToggleUnit} className="flex items-baseline gap-2 mb-1 active:scale-[0.97] transition-transform duration-100">
        <span className="text-4xl font-bold text-stone-900 transition-all duration-200">
          {totalGrams > 0 ? displayTotal : '0'}
        </span>
        <span className="text-xl text-teal-600">{unitLabel}</span>
      </button>

      {/* Dose count and time since last dose */}
      <div className="flex justify-between text-sm text-gray-500">
        <span>
          {doseCount} {doseCount === 1 ? 'dose' : 'doses'} today
        </span>
        <span>{timeSinceLabel}</span>
      </div>
    </div>
  );
}
