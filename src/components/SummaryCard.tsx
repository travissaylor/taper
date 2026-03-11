'use client';

import { formatRelativeTime } from '@/lib/dateUtils';
import type { Unit } from '@/lib/store';

interface SummaryCardProps {
  totalAmount: number;
  unit: Unit;
  doseCount: number;
  lastDoseTimestamp: string | null;
}

export function SummaryCard({
  totalAmount,
  unit,
  doseCount,
  lastDoseTimestamp,
}: SummaryCardProps) {
  const unitLabel = unit === 'grams' ? 'g' : 'capsules';
  const timeSinceLabel = lastDoseTimestamp
    ? formatRelativeTime(lastDoseTimestamp)
    : 'No doses yet';

  return (
    <div className="bg-white rounded-lg border border-stone-200 p-6 animate-fade-up">
      {/* Running total */}
      <div className="flex items-baseline gap-2 mb-1">
        <span className="text-4xl font-bold text-stone-900 transition-all duration-300">
          {totalAmount > 0 ? totalAmount.toFixed(unit === 'grams' ? 1 : 0) : '0'}
        </span>
        <span className="text-xl text-teal-600">{unitLabel}</span>
      </div>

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
