'use client';

import { useState } from 'react';
import { db } from '@/lib/db';
import { usePreferences } from '@/lib/store';

interface DoseModalProps {
  onClose: () => void;
  onLogCraving: () => void;
}

type Mood = 'rough' | 'okay' | 'good';

function sanitizeDecimalInput(value: string): string {
  // Allow only digits and a single decimal point
  const filtered = value.replace(/[^\d.]/g, '');
  const parts = filtered.split('.');
  if (parts.length > 2) {
    // More than one dot — keep first dot only
    return parts[0] + '.' + parts.slice(1).join('');
  }
  return filtered;
}

export function DoseModal({ onClose, onLogCraving }: DoseModalProps) {
  const unit = usePreferences((s) => s.unit);

  const [input, setInput] = useState('');
  const [mood, setMood] = useState<Mood | undefined>(undefined);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    setInput(sanitizeDecimalInput(e.target.value));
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
    { label: 'Okay', value: 'okay', activeClass: 'bg-stone-500 text-white border-stone-500' },
    { label: 'Good', value: 'good', activeClass: 'bg-teal-600 text-white border-teal-600' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col animate-slide-up"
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

      {/* Amount display and input */}
      <div className="flex-1 flex flex-col items-center justify-start px-4 gap-4 pt-8">
        {/* Amount label */}
        <div className="text-5xl font-bold text-stone-900 min-h-[64px] flex items-baseline gap-2">
          <span className={input === '' ? 'text-gray-300' : 'text-stone-900'}>
            {input === '' ? '0' : input}
          </span>
          <span className="text-2xl text-teal-600">
            {unit === 'grams' ? 'g' : 'caps'}
          </span>
        </div>

        {/* Native text input */}
        <input
          type="text"
          inputMode="decimal"
          value={input}
          onChange={handleInputChange}
          placeholder="0"
          autoFocus
          className="w-40 text-center text-2xl font-medium border-b-2 border-stone-300 focus:border-teal-600 outline-none bg-transparent text-stone-900 py-2 transition-colors"
          aria-label="Amount"
        />

        {/* Mood tags */}
        <div className="flex gap-2 mt-2">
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

      {/* Confirm button */}
      <div className="px-4 pb-4 pt-2">
        <button
          onClick={handleConfirm}
          disabled={isConfirmDisabled}
          className="bg-teal-600 text-white rounded-xl py-4 text-lg font-medium w-full disabled:opacity-40 disabled:cursor-not-allowed active:bg-teal-700 transition-all duration-100 active:scale-[0.98]"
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
          <div className="bg-teal-600 text-white text-xl font-semibold px-8 py-5 rounded-2xl shadow-lg animate-scale-in">
            {toastMessage}
          </div>
        </div>
      )}
    </div>
  );
}
