'use client';

import { useState } from 'react';
import { usePreferences } from '@/lib/store';
import { useBaselineStats } from '@/hooks/useBaselineStats';
import type { OnboardingPhase, Unit } from '@/lib/store';

interface OnboardingFlowProps {
  currentPhase: OnboardingPhase;
}

// Lazy imports to avoid circular dependency — TaperPlanCard is built in Task 2
// GoalSetupCard is built in Plan 03
let TaperPlanCardModule: React.ComponentType | null = null;

function UnitSetupStep() {
  const unit = usePreferences((s) => s.unit);
  const capsuleWeight = usePreferences((s) => s.capsuleWeight);
  const setUnit = usePreferences((s) => s.setUnit);
  const setCapsuleWeight = usePreferences((s) => s.setCapsuleWeight);
  const setOnboardingPhase = usePreferences((s) => s.setOnboardingPhase);

  const [selectedUnit, setSelectedUnit] = useState<Unit>(unit);
  const [weight, setWeight] = useState(String(capsuleWeight));

  function handleContinue() {
    setUnit(selectedUnit);
    if (selectedUnit === 'capsules') {
      const parsed = parseFloat(weight);
      if (!isNaN(parsed) && parsed > 0) {
        setCapsuleWeight(parsed);
      }
    }
    setOnboardingPhase('baseline');
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-green-800 mb-2">Welcome</h1>
        <p className="text-gray-600 text-sm">
          Let's set up how you measure your doses. You can change this later.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium text-gray-700">How do you measure?</p>
        <label className="flex items-center gap-3 p-4 bg-white rounded-xl border-2 cursor-pointer transition-colors"
          style={{ borderColor: selectedUnit === 'grams' ? '#16a34a' : '#e5e7eb' }}
        >
          <input
            type="radio"
            name="unit"
            value="grams"
            checked={selectedUnit === 'grams'}
            onChange={() => setSelectedUnit('grams')}
            className="text-green-600"
          />
          <div>
            <p className="font-medium text-gray-800">Grams</p>
            <p className="text-xs text-gray-500">I weigh my doses on a scale</p>
          </div>
        </label>
        <label className="flex items-center gap-3 p-4 bg-white rounded-xl border-2 cursor-pointer transition-colors"
          style={{ borderColor: selectedUnit === 'capsules' ? '#16a34a' : '#e5e7eb' }}
        >
          <input
            type="radio"
            name="unit"
            value="capsules"
            checked={selectedUnit === 'capsules'}
            onChange={() => setSelectedUnit('capsules')}
            className="text-green-600"
          />
          <div>
            <p className="font-medium text-gray-800">Capsules</p>
            <p className="text-xs text-gray-500">I count capsules</p>
          </div>
        </label>
      </div>

      {selectedUnit === 'capsules' && (
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-gray-700">
            Grams per capsule
          </label>
          <input
            type="number"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            step="0.1"
            min="0.1"
            className="w-full p-3 border border-gray-200 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-400"
            placeholder="0.5"
          />
          <p className="text-xs text-gray-400">
            Common capsule sizes: 0.5g (size 00), 0.4g (size 0)
          </p>
        </div>
      )}

      <button
        onClick={handleContinue}
        className="w-full py-4 rounded-xl bg-green-600 text-white font-semibold text-base active:bg-green-700 transition-colors"
      >
        Continue
      </button>
    </div>
  );
}

function BaselineStep() {
  const setOnboardingPhase = usePreferences((s) => s.setOnboardingPhase);
  const stats = useBaselineStats();

  const dayCount = stats?.dayCount ?? 0;
  const isReady = stats?.isReady ?? false;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-green-800 mb-2">Learning your pattern</h1>
        <p className="text-gray-600 text-sm">
          Keep logging naturally — no changes needed yet. We'll use your real pattern to build a
          personalized taper plan.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-green-100 p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Baseline progress</span>
          <span className="text-sm font-semibold text-green-600">
            {dayCount} / 5 days
          </span>
        </div>
        <div className="w-full bg-green-100 rounded-full h-2">
          <div
            className="bg-green-500 h-2 rounded-full transition-all"
            style={{ width: `${Math.min(100, (dayCount / 5) * 100)}%` }}
          />
        </div>
        {!isReady && (
          <p className="text-xs text-gray-400">
            Keep logging naturally. Your taper plan will be ready soon.
          </p>
        )}
      </div>

      {isReady ? (
        <button
          onClick={() => setOnboardingPhase('taper_plan')}
          className="w-full py-4 rounded-xl bg-green-600 text-white font-semibold text-base active:bg-green-700 transition-colors"
        >
          See your plan
        </button>
      ) : (
        <div className="p-4 bg-green-50 rounded-xl border border-green-100">
          <p className="text-sm text-green-700 text-center">
            Come back after logging a few more days
          </p>
        </div>
      )}
    </div>
  );
}

// Dynamically loaded to avoid build-time circular deps
function TaperPlanStepWrapper() {
  const { TaperPlanCard } = require('./TaperPlanCard') as { TaperPlanCard: React.ComponentType };
  return <TaperPlanCard />;
}

export function OnboardingFlow({ currentPhase }: OnboardingFlowProps) {
  return (
    <div className="flex min-h-screen items-start justify-center bg-green-50 pt-16 pb-8 px-4">
      <div className="w-full max-w-md">
        {currentPhase === 'unit_setup' && <UnitSetupStep />}
        {currentPhase === 'baseline' && <BaselineStep />}
        {currentPhase === 'taper_plan' && <TaperPlanStepWrapper />}
        {currentPhase === 'goal_setup' && (
          <div className="flex flex-col gap-4">
            <h1 className="text-xl font-semibold text-green-800">Set your goals</h1>
            <div className="text-sm text-gray-500">Goal setup coming soon</div>
          </div>
        )}
      </div>
    </div>
  );
}
