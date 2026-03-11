'use client';

import { useState, useEffect } from 'react';
import { Drawer } from 'vaul';
import { db } from '@/lib/db';
import { GradientSlider } from './GradientSlider';

const INTENSITY_COLORS = ['#22c55e', '#eab308', '#ef4444'];

interface CravingDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CravingDrawer({ open, onOpenChange }: CravingDrawerProps) {
  const [intensity, setIntensity] = useState<number | undefined>(undefined);
  const [isSaving, setIsSaving] = useState(false);

  // Reset state when drawer opens
  useEffect(() => {
    if (open) {
      setIntensity(undefined);
      setIsSaving(false);
    }
  }, [open]);

  async function handleConfirm() {
    if (isSaving) return;
    setIsSaving(true);

    try {
      await db.cravings.add({
        timestamp: new Date().toISOString(),
        ...(intensity !== undefined ? { intensity } : {}),
      });

      onOpenChange(false);
    } catch {
      setIsSaving(false);
    }
  }

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40 z-40" />
        <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl bg-white flex flex-col max-h-[90dvh]">
          <Drawer.Handle className="mx-auto mt-3 mb-1 w-12 h-1.5 rounded-full bg-stone-300 flex-shrink-0" />

          {/* Scrollable body */}
          <div className="flex-1 overflow-y-auto px-4 pb-4">
            {/* Title */}
            <div className="py-6 text-center">
              <h2 className="text-xl font-semibold text-stone-900">Log Craving</h2>
            </div>

            {/* Intensity section */}
            <div className="mb-6">
              <p className="text-sm font-medium text-stone-600 mb-2">How strong is it?</p>
              <GradientSlider
                value={intensity ?? 0.5}
                onChange={(v) => setIntensity(v)}
                colors={INTENSITY_COLORS}
                aria-label="Intensity slider"
              />
            </div>
          </div>

          {/* Sticky confirm footer */}
          <div
            className="border-t border-stone-200 px-4 py-4 flex-shrink-0"
            style={{ paddingBottom: 'max(16px, env(safe-area-inset-bottom))' }}
          >
            <button
              onClick={handleConfirm}
              disabled={isSaving}
              aria-label="Log craving"
              className="bg-teal-600 text-white rounded-lg py-4 text-lg font-medium w-full disabled:opacity-40 disabled:cursor-not-allowed active:bg-teal-700 transition-all duration-100 active:scale-[0.98]"
            >
              Log craving
            </button>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
