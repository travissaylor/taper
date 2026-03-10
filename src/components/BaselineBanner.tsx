'use client';

import { usePreferences } from '@/lib/store';
import type { Unit } from '@/lib/store';

interface BaselineBannerProps {
  dayCount: number;
  totalAmount: number;
  unit: Unit;
}

export function BaselineBanner({ dayCount, totalAmount, unit }: BaselineBannerProps) {
  const setOnboardingPhase = usePreferences((s) => s.setOnboardingPhase);
  const unitLabel = unit === 'capsules' ? ' caps' : 'g';
  const progressPercent = Math.min(100, (dayCount / 5) * 100);
  const isReady = dayCount >= 5;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-green-100 p-6 flex flex-col gap-4 animate-fade-up">
      <div>
        <h2 className="text-xl font-semibold text-green-800">
          {isReady ? 'Baseline complete!' : 'Learning your pattern'}
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          {isReady
            ? 'We have enough data to build your personalized taper plan.'
            : 'Keep logging naturally. Your taper plan will be ready in a few days.'}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">Baseline progress</span>
          <span className="text-sm font-semibold text-green-600">Day {dayCount} of 5</span>
        </div>
        <div className="w-full bg-green-100 rounded-full h-2 overflow-hidden">
          <div
            className={`bg-green-500 h-2 rounded-full transition-all duration-700 ease-out relative ${isReady ? 'bg-green-600' : ''}`}
            style={{ width: `${progressPercent}%` }}
          >
            {/* Subtle shine effect on progress bar */}
            <div
              className="absolute inset-0 rounded-full overflow-hidden"
              style={{ opacity: isReady ? 0 : 0.3 }}
            >
              <div
                className="h-full w-1/3 bg-gradient-to-r from-transparent via-white to-transparent"
                style={{ animation: 'progress-shine 2.5s ease-in-out infinite' }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-green-50 pt-3">
        <span className="text-2xl font-bold text-gray-800">
          {totalAmount}{unitLabel}
        </span>
        <span className="text-sm text-gray-500 ml-2">today</span>
      </div>

      {isReady && (
        <button
          onClick={() => setOnboardingPhase('taper_plan')}
          className="w-full py-3 rounded-xl bg-green-600 text-white font-semibold text-base active:bg-green-700 active:scale-[0.98] transition-all duration-100"
          style={{ animation: 'glow-pulse 2s ease-in-out infinite' }}
        >
          See your taper plan
        </button>
      )}
    </div>
  );
}
