'use client';

import Link from 'next/link';
import { usePreferences } from '@/lib/store';
import { useHasMounted } from '@/hooks/useHasMounted';

export default function SettingsPage() {
  const hasMounted = useHasMounted();
  const { unit, capsuleWeight, setUnit, setCapsuleWeight } = usePreferences();

  if (!hasMounted) {
    // Prevent hydration mismatch — render skeleton until mounted
    return (
      <main className="flex min-h-screen flex-col items-center bg-green-50 px-6 py-12">
        <div className="w-full max-w-md">
          <div className="h-8 w-24 animate-pulse rounded bg-green-200" />
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center bg-green-50 px-6 py-12">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-1 text-sm text-green-600 hover:text-green-700"
        >
          &larr; Back
        </Link>

        <h1 className="mb-8 text-2xl font-semibold text-green-800">Settings</h1>

        {/* Unit toggle */}
        <section className="mb-8">
          <h2 className="mb-3 text-sm font-medium uppercase tracking-wider text-green-700">
            Preferred unit
          </h2>
          <div className="flex gap-3">
            <button
              onClick={() => setUnit('grams')}
              className={`flex-1 rounded-xl border-2 py-3 text-sm font-medium transition-colors ${
                unit === 'grams'
                  ? 'border-green-600 bg-green-600 text-white'
                  : 'border-green-200 bg-white text-green-700 hover:border-green-400'
              }`}
            >
              Grams
            </button>
            <button
              onClick={() => setUnit('capsules')}
              className={`flex-1 rounded-xl border-2 py-3 text-sm font-medium transition-colors ${
                unit === 'capsules'
                  ? 'border-green-600 bg-green-600 text-white'
                  : 'border-green-200 bg-white text-green-700 hover:border-green-400'
              }`}
            >
              Capsules
            </button>
          </div>
        </section>

        {/* Capsule weight — only visible when unit is capsules */}
        {unit === 'capsules' && (
          <section className="mb-8">
            <h2 className="mb-3 text-sm font-medium uppercase tracking-wider text-green-700">
              Grams per capsule
            </h2>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min="0.1"
                max="2"
                step="0.05"
                value={capsuleWeight}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  if (!isNaN(val) && val > 0) {
                    setCapsuleWeight(val);
                  }
                }}
                className="w-28 rounded-xl border-2 border-green-200 bg-white px-4 py-3 text-sm text-green-800 focus:border-green-600 focus:outline-none"
              />
              <span className="text-sm text-green-600">g / capsule</span>
            </div>
            <p className="mt-2 text-xs text-green-500">
              Typical capsule weight is 0.5g. Adjust to match your capsules.
            </p>
          </section>
        )}

        <p className="text-xs text-green-400">
          All settings are stored locally on your device.
        </p>
      </div>
    </main>
  );
}
