'use client';

import { useState } from 'react';
import { usePreferences } from '@/lib/store';
import { useBaselineStats } from '@/hooks/useBaselineStats';
import { computeTaperPlan } from '@/lib/taperCalc';

export function TaperPlanCard() {
  const setWeeklyReductionTarget = usePreferences((s) => s.setWeeklyReductionTarget);
  const setDailyAmountGoal = usePreferences((s) => s.setDailyAmountGoal);
  const setOnboardingPhase = usePreferences((s) => s.setOnboardingPhase);

  const stats = useBaselineStats();
  const [isAdjusting, setIsAdjusting] = useState(false);
  const [adjustedTarget, setAdjustedTarget] = useState('');

  // Loading skeleton
  if (stats === undefined) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-green-100 p-6 animate-pulse flex flex-col gap-4">
        <div className="h-6 bg-green-100 rounded w-48" />
        <div className="h-4 bg-green-50 rounded w-64" />
        <div className="h-4 bg-green-50 rounded w-56" />
        <div className="h-10 bg-green-100 rounded" />
      </div>
    );
  }

  const { avgDailyGrams } = stats;

  // Edge case: not enough data
  if (avgDailyGrams === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-green-100 p-6 flex flex-col gap-4">
        <h2 className="text-xl font-semibold text-green-800">Your taper plan</h2>
        <p className="text-gray-500 text-sm">
          Not enough data yet. Keep logging and come back soon.
        </p>
      </div>
    );
  }

  const plan = computeTaperPlan(avgDailyGrams);

  function handleAccept() {
    setWeeklyReductionTarget(plan.weeklyTargetGrams);
    setDailyAmountGoal(plan.weeklyTargetGrams);
    setOnboardingPhase('goal_setup');
  }

  function handleConfirmAdjust() {
    const parsed = parseFloat(adjustedTarget);
    if (!isNaN(parsed) && parsed > 0) {
      setWeeklyReductionTarget(parsed);
      setDailyAmountGoal(parsed);
      setOnboardingPhase('goal_setup');
    }
  }

  function handleSkip() {
    setWeeklyReductionTarget(null);
    setOnboardingPhase('goal_setup');
  }

  function handleAdjustToggle() {
    setAdjustedTarget(String(plan.weeklyTargetGrams));
    setIsAdjusting(true);
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-green-100 p-6 flex flex-col gap-5">
      <div>
        <h2 className="text-xl font-semibold text-green-800">Your taper plan</h2>
        <p className="text-sm text-gray-500 mt-1">
          Based on your last {stats.dayCount} days of logging.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between p-3 bg-green-50 rounded-xl">
          <span className="text-sm text-gray-600">Your average</span>
          <span className="text-sm font-semibold text-gray-800">
            {plan.baselineAvgGrams}g/day
          </span>
        </div>
        <div className="flex items-center justify-between p-3 bg-green-50 rounded-xl">
          <span className="text-sm text-gray-600">Suggested target</span>
          <span className="text-sm font-semibold text-green-700">
            {plan.weeklyTargetGrams}g/day <span className="text-xs text-gray-400">(~10% reduction)</span>
          </span>
        </div>
      </div>

      {isAdjusting ? (
        <div className="flex flex-col gap-3">
          <label className="text-sm font-medium text-gray-700">
            Custom daily target (grams)
          </label>
          <input
            type="number"
            value={adjustedTarget}
            onChange={(e) => setAdjustedTarget(e.target.value)}
            step="0.1"
            min="0.1"
            className="w-full p-3 border border-gray-200 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-400"
          />
          <button
            onClick={handleConfirmAdjust}
            className="w-full py-3 rounded-xl bg-green-600 text-white font-semibold text-sm active:bg-green-700 transition-colors"
          >
            Set target
          </button>
          <button
            onClick={() => setIsAdjusting(false)}
            className="w-full py-3 rounded-xl bg-white text-gray-600 font-medium text-sm border border-gray-200 active:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <button
            onClick={handleAccept}
            className="w-full py-4 rounded-xl bg-green-600 text-white font-semibold text-base active:bg-green-700 transition-colors"
          >
            Sounds good
          </button>
          <button
            onClick={handleAdjustToggle}
            className="w-full py-3 rounded-xl bg-white text-green-700 font-medium text-sm border-2 border-green-600 active:bg-green-50 transition-colors"
          >
            Adjust
          </button>
          <button
            onClick={handleSkip}
            className="w-full py-3 text-gray-400 text-sm font-medium active:text-gray-600 transition-colors"
          >
            Skip for now
          </button>
        </div>
      )}
    </div>
  );
}
