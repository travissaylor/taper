'use client';

import { formatRelativeTime } from '@/lib/dateUtils';
import type { Unit } from '@/lib/store';

interface SummaryCardProps {
  totalAmount: number;
  unit: Unit;
  doseCount: number;
  lastDoseTimestamp: string | null;
  dailyAmountGoalGrams?: number | null;
  dailyDoseCountGoal?: number | null;
  firstDoseHourGoal?: number | null;
}

function formatHour(hour: number): string {
  if (hour === 0) return '12:00 AM';
  if (hour < 12) return `${hour}:00 AM`;
  if (hour === 12) return '12:00 PM';
  return `${hour - 12}:00 PM`;
}

export function SummaryCard({
  totalAmount,
  unit,
  doseCount,
  lastDoseTimestamp,
  dailyAmountGoalGrams,
  dailyDoseCountGoal,
  firstDoseHourGoal,
}: SummaryCardProps) {
  const unitLabel = unit === 'grams' ? 'g' : 'capsules';
  const timeSinceLabel = lastDoseTimestamp
    ? formatRelativeTime(lastDoseTimestamp)
    : 'No doses yet';

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6 animate-fade-up">
      {/* Running total */}
      <div className="flex items-baseline gap-2 mb-1">
        <span className="text-4xl font-bold text-stone-900 transition-all duration-300">
          {totalAmount > 0 ? totalAmount.toFixed(unit === 'grams' ? 1 : 0) : '0'}
        </span>
        <span className="text-xl text-teal-600">{unitLabel}</span>
        {dailyAmountGoalGrams != null && (
          <span className="text-sm text-stone-500 ml-auto">/ {dailyAmountGoalGrams}g goal</span>
        )}
      </div>

      {/* Dose count and time since last dose */}
      <div className="flex justify-between text-sm text-gray-500">
        <span>
          {doseCount} {doseCount === 1 ? 'dose' : 'doses'} today
          {dailyDoseCountGoal != null && (
            <span className="text-stone-500"> / {dailyDoseCountGoal} goal</span>
          )}
        </span>
        <span>{timeSinceLabel}</span>
      </div>

      {firstDoseHourGoal != null && (
        <p className="text-xs text-stone-500 mt-2">
          First dose goal: {formatHour(firstDoseHourGoal)}
        </p>
      )}
    </div>
  );
}
