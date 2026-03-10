'use client';

import type { Unit } from '@/lib/store';

interface BaselineBannerProps {
  dayCount: number;
  totalAmount: number;
  unit: Unit;
}

export function BaselineBanner({ dayCount, totalAmount, unit }: BaselineBannerProps) {
  const unitLabel = unit === 'capsules' ? ' caps' : 'g';
  const progressPercent = Math.min(100, (dayCount / 5) * 100);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-green-100 p-6 flex flex-col gap-4">
      <div>
        <h2 className="text-xl font-semibold text-green-800">Learning your pattern</h2>
        <p className="text-sm text-gray-500 mt-1">
          Keep logging naturally. Your taper plan will be ready in a few days.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">Baseline progress</span>
          <span className="text-sm font-semibold text-green-600">Day {dayCount} of 5</span>
        </div>
        <div className="w-full bg-green-100 rounded-full h-1.5">
          <div
            className="bg-green-500 h-1.5 rounded-full transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div className="border-t border-green-50 pt-3">
        <span className="text-2xl font-bold text-gray-800">
          {totalAmount}{unitLabel}
        </span>
        <span className="text-sm text-gray-500 ml-2">today</span>
      </div>
    </div>
  );
}
