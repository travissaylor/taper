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
    <div className="bg-white rounded-2xl shadow-sm border border-green-100 p-6">
      {/* Running total */}
      <div className="flex items-baseline gap-2 mb-1">
        <span className="text-4xl font-bold text-green-800">
          {totalAmount > 0 ? totalAmount.toFixed(unit === 'grams' ? 1 : 0) : '0'}
        </span>
        <span className="text-xl text-green-600">{unitLabel}</span>
        <span className="text-xl text-gray-300">/ --</span>
      </div>

      {/* Placeholder target hint */}
      <p className="text-xs text-gray-400 mb-4">
        Set a goal after your first week
      </p>

      {/* Dose count and time since last dose */}
      <div className="flex justify-between text-sm text-gray-500">
        <span>{doseCount} {doseCount === 1 ? 'dose' : 'doses'} today</span>
        <span>{timeSinceLabel}</span>
      </div>
    </div>
  );
}
