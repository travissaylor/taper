'use client';

import { useEffect } from 'react';
import { AnimatedCheckmark } from './AnimatedCheckmark';
import { db } from '@/lib/db';

interface CravingToastProps {
  cravingId: number;
  onDismiss: () => void;
}

const AUTO_DISMISS_MS = 3000;

export function CravingToast({ cravingId, onDismiss }: CravingToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss();
    }, AUTO_DISMISS_MS);

    return () => clearTimeout(timer);
  }, [onDismiss]);

  async function handleIntensity(intensity: 1 | 2 | 3 | 4 | 5) {
    await db.cravings.update(cravingId, { intensity });
    onDismiss();
  }

  return (
    <div className="fixed bottom-20 left-4 right-4 z-50 bg-white rounded-2xl shadow-lg border border-amber-200 p-4 max-w-md mx-auto animate-slide-up"
      style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom, 0px))' }}>
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <AnimatedCheckmark size={22} className="text-amber-600" />
          <span className="font-medium text-amber-800">Craving resisted</span>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm text-gray-500">How strong was it?</span>
          <div className="flex gap-2">
            {([1, 2, 3, 4, 5] as const).map((n) => (
              <button
                key={n}
                onClick={() => handleIntensity(n)}
                className="flex-1 py-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 font-medium text-sm active:bg-amber-200 active:scale-95 transition-all duration-100"
                aria-label={`Intensity ${n}`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
