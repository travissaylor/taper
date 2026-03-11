'use client';

import { useState, useEffect } from 'react';
import { Drawer } from 'vaul';
import { ChevronDown } from 'lucide-react';
import { db } from '@/lib/db';
import { usePreferences } from '@/lib/store';
import { sanitizeDecimalInput, convertAmount } from '@/lib/inputUtils';
import { GradientSlider } from './GradientSlider';

const MOOD_COLORS = ['#ef4444', '#eab308', '#22c55e'];

interface DoseDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onLogCraving: () => void;
}

export function DoseDrawer({ open, onOpenChange, onLogCraving }: DoseDrawerProps) {
  const unit = usePreferences((s) => s.unit);
  const capsuleWeight = usePreferences((s) => s.capsuleWeight);
  const setUnit = usePreferences((s) => s.setUnit);

  const [input, setInput] = useState('');
  const [mood, setMood] = useState<number | undefined>(undefined);
  const [isSaving, setIsSaving] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [customDate, setCustomDate] = useState('');
  const [customTime, setCustomTime] = useState('');

  // Reset state when drawer opens
  useEffect(() => {
    if (open) {
      setInput('');
      setMood(undefined);
      setIsSaving(false);
      setShowAdvanced(false);
      setCustomDate('');
      setCustomTime('');
    }
  }, [open]);

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    setInput(sanitizeDecimalInput(e.target.value));
  }

  function handleUnitToggle() {
    const newUnit = unit === 'grams' ? 'capsules' : 'grams';
    const converted = convertAmount(input, unit, newUnit, capsuleWeight);
    setInput(converted);
    setUnit(newUnit);
  }

  async function handleConfirm() {
    if (isSaving) return;
    const amount = parseFloat(input);
    if (isNaN(amount) || amount <= 0 || input === '' || input === '.') return;

    setIsSaving(true);

    try {
      const { unit: currentUnit, capsuleWeight: cw } = usePreferences.getState();
      const gramsEquivalent = currentUnit === 'grams' ? amount : amount * cw;

      let timestamp: string;
      if (showAdvanced && customDate && customTime) {
        timestamp = new Date(`${customDate}T${customTime}`).toISOString();
      } else {
        timestamp = new Date().toISOString();
      }

      await db.doses.add({
        amount,
        unit: currentUnit,
        gramsEquivalent,
        timestamp,
        ...(mood !== undefined ? { mood } : {}),
      });

      onOpenChange(false);
    } catch {
      setIsSaving(false);
    }
  }

  const isConfirmDisabled = isSaving || input === '' || input === '.';
  const unitLabel = unit === 'grams' ? 'g' : 'caps';

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40 z-40" />
        <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl bg-white flex flex-col max-h-[90dvh]">
          <Drawer.Handle className="mx-auto mt-3 mb-1 w-12 h-1.5 rounded-full bg-stone-300 flex-shrink-0" />

          {/* Scrollable body */}
          <div className="flex-1 overflow-y-auto px-4 pb-4">
            {/* Amount display */}
            <div className="flex items-baseline justify-center gap-2 py-6">
              <span className={`text-5xl font-bold ${input === '' ? 'text-gray-300' : 'text-stone-900'}`}>
                {input === '' ? '0' : input}
              </span>
              <button
                onClick={handleUnitToggle}
                aria-label="Toggle unit"
                className="text-2xl font-semibold text-teal-600 active:opacity-70"
              >
                {unitLabel}
              </button>
            </div>

            {/* Native text input */}
            <input
              type="text"
              inputMode="decimal"
              value={input}
              onChange={handleInputChange}
              placeholder="0"
              autoFocus
              aria-label="Amount"
              className="w-full text-center text-2xl font-medium border-b-2 border-stone-300 focus:border-teal-600 outline-none bg-transparent text-stone-900 py-2 transition-colors mb-6"
            />

            {/* Mood section */}
            <div className="mb-6">
              <p className="text-sm font-medium text-stone-600 mb-2">Mood (optional)</p>
              <GradientSlider
                value={mood ?? 0.5}
                onChange={(v) => setMood(v)}
                colors={MOOD_COLORS}
                aria-label="Mood slider"
              />
            </div>

            {/* Advanced section */}
            <div className="mb-4">
              <button
                onClick={() => setShowAdvanced((prev) => !prev)}
                aria-label="Advanced options"
                aria-expanded={showAdvanced}
                className="flex items-center gap-1 text-sm text-stone-500 font-medium"
              >
                Advanced
                <ChevronDown
                  size={16}
                  className={`transition-transform ${showAdvanced ? 'rotate-180' : ''}`}
                />
              </button>

              {showAdvanced && (
                <div className="flex gap-3 mt-3">
                  <div className="flex-1">
                    <label htmlFor="dose-date" className="block text-xs text-stone-500 mb-1">
                      Date
                    </label>
                    <input
                      id="dose-date"
                      type="date"
                      value={customDate}
                      onChange={(e) => setCustomDate(e.target.value)}
                      aria-label="Date"
                      className="w-full border border-stone-300 rounded px-2 py-1.5 text-sm text-stone-900"
                    />
                  </div>
                  <div className="flex-1">
                    <label htmlFor="dose-time" className="block text-xs text-stone-500 mb-1">
                      Time
                    </label>
                    <input
                      id="dose-time"
                      type="time"
                      value={customTime}
                      onChange={(e) => setCustomTime(e.target.value)}
                      aria-label="Time"
                      className="w-full border border-stone-300 rounded px-2 py-1.5 text-sm text-stone-900"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Craving link */}
            <div className="text-center py-2">
              <button
                onClick={() => {
                  onLogCraving();
                  onOpenChange(false);
                }}
                className="text-sm text-stone-500 underline"
              >
                Resisting? Log as craving instead →
              </button>
            </div>
          </div>

          {/* Sticky confirm footer */}
          <div
            className="border-t border-stone-200 px-4 py-4 flex-shrink-0"
            style={{ paddingBottom: 'max(16px, env(safe-area-inset-bottom))' }}
          >
            <button
              onClick={handleConfirm}
              disabled={isConfirmDisabled}
              aria-label="Log dose"
              className="bg-teal-600 text-white rounded-lg py-4 text-lg font-medium w-full disabled:opacity-40 disabled:cursor-not-allowed active:bg-teal-700 transition-all duration-100 active:scale-[0.98]"
            >
              Log dose
            </button>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
