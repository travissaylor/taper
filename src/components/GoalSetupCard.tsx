'use client';

import { useState } from 'react';
import { usePreferences } from '@/lib/store';

export function GoalSetupCard() {
  const setDailyAmountGoal = usePreferences((s) => s.setDailyAmountGoal);
  const setDailyDoseCountGoal = usePreferences((s) => s.setDailyDoseCountGoal);
  const setFirstDoseHourGoal = usePreferences((s) => s.setFirstDoseHourGoal);
  const setOnboardingPhase = usePreferences((s) => s.setOnboardingPhase);
  const weeklyReductionTargetGrams = usePreferences((s) => s.weeklyReductionTargetGrams);

  const [dailyAmountInput, setDailyAmountInput] = useState(
    weeklyReductionTargetGrams !== null ? weeklyReductionTargetGrams.toFixed(1) : ''
  );
  const [doseCountInput, setDoseCountInput] = useState('');
  const [firstDoseHourInput, setFirstDoseHourInput] = useState('');

  function handleDone() {
    const dailyAmount = dailyAmountInput !== '' ? parseFloat(dailyAmountInput) : null;
    const doseCount = doseCountInput !== '' ? parseInt(doseCountInput, 10) : null;
    const firstDoseHour = firstDoseHourInput !== '' ? parseInt(firstDoseHourInput, 10) : null;

    setDailyAmountGoal(dailyAmount);
    setDailyDoseCountGoal(doseCount);
    setFirstDoseHourGoal(firstDoseHour);
    setOnboardingPhase('complete');
  }

  // Generate hour options from 6 AM to 6 PM (18:00)
  const hourOptions = Array.from({ length: 13 }, (_, i) => i + 6);

  function formatHour(hour: number): string {
    if (hour === 0) return '12:00 AM';
    if (hour < 12) return `${hour}:00 AM`;
    if (hour === 12) return '12:00 PM';
    return `${hour - 12}:00 PM`;
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-green-100 p-6">
      <h2 className="text-lg font-semibold text-green-800 mb-1">Set your goals</h2>
      <p className="text-sm text-gray-500 mb-6">
        These are guidelines, not rules. Any progress counts.
      </p>

      <div className="flex flex-col gap-5">
        {/* Daily amount goal */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="daily-amount-goal"
            className="text-sm font-medium text-gray-700"
          >
            Aim for less each day
          </label>
          <p className="text-xs text-gray-400">
            How many grams per day would feel like progress?
          </p>
          <div className="flex items-center gap-2 mt-1">
            <input
              id="daily-amount-goal"
              type="number"
              step="0.1"
              min="0"
              value={dailyAmountInput}
              onChange={(e) => setDailyAmountInput(e.target.value)}
              placeholder="e.g. 5.0"
              aria-label="Aim for less each day"
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-32 focus:outline-none focus:ring-2 focus:ring-green-400"
            />
            <span className="text-sm text-gray-500">grams per day</span>
          </div>
        </div>

        {/* Dose count goal */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="dose-count-goal"
            className="text-sm font-medium text-gray-700"
          >
            Aim for fewer doses
          </label>
          <p className="text-xs text-gray-400">
            Fewer doses can mean less dependency on timing.
          </p>
          <div className="flex items-center gap-2 mt-1">
            <input
              id="dose-count-goal"
              type="number"
              step="1"
              min="1"
              value={doseCountInput}
              onChange={(e) => setDoseCountInput(e.target.value)}
              placeholder="e.g. 3"
              aria-label="Aim for fewer doses"
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-32 focus:outline-none focus:ring-2 focus:ring-green-400"
            />
            <span className="text-sm text-gray-500">doses per day</span>
          </div>
        </div>

        {/* First dose time goal */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="first-dose-hour-goal"
            className="text-sm font-medium text-gray-700"
          >
            Try to wait a bit longer
          </label>
          <p className="text-xs text-gray-400">
            Pushing back your first dose gradually can help.
          </p>
          <select
            id="first-dose-hour-goal"
            value={firstDoseHourInput}
            onChange={(e) => setFirstDoseHourInput(e.target.value)}
            aria-label="Try to wait a bit longer"
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-44 mt-1 focus:outline-none focus:ring-2 focus:ring-green-400"
          >
            <option value="">No goal set</option>
            {hourOptions.map((hour) => (
              <option key={hour} value={String(hour)}>
                Until {formatHour(hour)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        onClick={handleDone}
        className="mt-8 w-full py-4 rounded-xl bg-green-600 text-white font-semibold text-base active:bg-green-700 transition-colors"
      >
        Done
      </button>
    </div>
  );
}
