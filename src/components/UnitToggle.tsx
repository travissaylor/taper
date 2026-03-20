'use client';

import { usePreferences } from '@/lib/store';

export function UnitToggle() {
  const unit = usePreferences((s) => s.unit);
  const setUnit = usePreferences((s) => s.setUnit);

  return (
    <div className="flex bg-surface-container-low rounded-full p-1.5">
      <button
        onClick={() => setUnit('grams')}
        className={`flex-1 py-2 px-4 rounded-full text-sm font-body transition-all ${
          unit === 'grams'
            ? 'bg-surface-container-lowest text-primary font-semibold shadow-sm'
            : 'text-on-surface-variant hover:text-on-surface'
        }`}
      >
        Grams
      </button>
      <button
        onClick={() => setUnit('capsules')}
        className={`flex-1 py-2 px-4 rounded-full text-sm font-body transition-all ${
          unit === 'capsules'
            ? 'bg-surface-container-lowest text-primary font-semibold shadow-sm'
            : 'text-on-surface-variant hover:text-on-surface'
        }`}
      >
        Capsules
      </button>
    </div>
  );
}
