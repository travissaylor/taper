'use client';

import { useState } from 'react';
import { Numpad } from './Numpad';
import { AnimatedCheckmark } from './AnimatedCheckmark';
import { applyNumpadKey } from '@/lib/numpadUtils';
import { db } from '@/lib/db';
import { usePreferences } from '@/lib/store';
import { evaluateMilestones } from '@/lib/milestoneEngine';

interface DoseModalProps {
  onClose: () => void;
  onLogCraving: () => void;
}

type Mood = 'rough' | 'okay' | 'good';

export function DoseModal({ onClose, onLogCraving }: DoseModalProps) {
  const unit = usePreferences((s) => s.unit);

  const [input, setInput] = useState('');
  const [mood, setMood] = useState<Mood | undefined>(undefined);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function handleKey(key: string) {
    setInput((prev) => applyNumpadKey(prev, key));
  }

  function handleMoodToggle(tag: Mood) {
    setMood((prev) => (prev === tag ? undefined : tag));
  }

  async function handleConfirm() {
    if (isSaving) return;
    const amount = parseFloat(input);
    if (isNaN(amount) || amount <= 0 || input === '' || input === '.') return;

    setIsSaving(true);

    try {
      const { unit: currentUnit, capsuleWeight } = usePreferences.getState();
      const gramsEquivalent =
        currentUnit === 'grams' ? amount : amount * capsuleWeight;

      await db.doses.add({
        amount,
        unit: currentUnit,
        gramsEquivalent,
        timestamp: new Date().toISOString(),
        mood,
      });

      await evaluateMilestones();

      const label =
        currentUnit === 'grams'
          ? `Logged ${amount}g`
          : `Logged ${amount} capsules`;
      setToastMessage(label);

      setTimeout(() => {
        setToastMessage(null);
        onClose();
      }, 1500);
    } catch {
      setToastMessage('Failed to save — please try again');
      setIsSaving(false);
      setTimeout(() => setToastMessage(null), 2000);
    }
  }

  const isConfirmDisabled = isSaving || input === '' || input === '.';

  const moodTags: { label: string; value: Mood; activeClass: string }[] = [
    { label: 'Rough', value: 'rough', activeClass: 'bg-rose-500 text-white border-rose-500' },
    { label: 'Okay', value: 'okay', activeClass: 'bg-amber-500 text-white border-amber-500' },
    { label: 'Good', value: 'good', activeClass: 'bg-green-600 text-white border-green-600' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-green-50 flex flex-col animate-slide-up"
      style={{ padding: 'env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px) env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px)' }}>
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <button
          onClick={onClose}
          className="text-2xl text-gray-500 leading-none"
          aria-label="Close"
        >
          ×
        </button>
        <span className="text-sm font-medium text-gray-500">Log Dose</span>
        <div className="w-8" />
      </div>

      {/* Amount display */}
      <div className="flex-1 flex flex-col items-center justify-start px-4 gap-4 pt-2">
        <div className="text-5xl font-bold text-green-800 min-h-[64px]">
          {input === '' ? (
            <span className="text-gray-300">0</span>
          ) : (
            <span>{input}</span>
          )}{' '}
          <span className="text-2xl text-green-600">
            {unit === 'grams' ? 'g' : 'caps'}
          </span>
        </div>

        {/* Mood tags */}
        <div className="flex gap-2">
          {moodTags.map(({ label, value, activeClass }) => (
            <button
              key={value}
              onClick={() => handleMoodToggle(value)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                mood === value
                  ? activeClass
                  : 'bg-white text-gray-600 border-gray-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Numpad */}
      <div className="px-4 pb-2">
        <Numpad onKey={handleKey} />
      </div>

      {/* Confirm button */}
      <div className="px-4 pb-4 pt-2">
        <button
          onClick={handleConfirm}
          disabled={isConfirmDisabled}
          className="bg-green-600 text-white rounded-xl py-4 text-lg font-medium w-full disabled:opacity-40 disabled:cursor-not-allowed active:bg-green-700 transition-all duration-100 active:scale-[0.98]"
        >
          Log dose
        </button>
      </div>

      {/* Log as craving link */}
      <div className="pb-6 text-center">
        <button
          onClick={() => {
            onLogCraving();
            onClose();
          }}
          className="text-sm text-gray-500 underline"
        >
          Resisting? Log as craving instead →
        </button>
      </div>

      {/* Toast overlay */}
      {toastMessage && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="bg-green-600 text-white text-xl font-semibold px-8 py-5 rounded-2xl shadow-lg animate-scale-in flex items-center gap-3">
            <AnimatedCheckmark size={24} className="text-white" />
            {toastMessage}
          </div>
        </div>
      )}
    </div>
  );
}
