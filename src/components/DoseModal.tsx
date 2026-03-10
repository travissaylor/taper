'use client';

import { useState, useEffect } from 'react';
import { Numpad } from './Numpad';
import { applyNumpadKey } from '@/lib/numpadUtils';
import { db } from '@/lib/db';
import { usePreferences } from '@/lib/store';
import type { Unit } from '@/lib/store';
import { evaluateMilestones } from '@/lib/milestoneEngine';

interface DoseModalProps {
  onClose: () => void;
  onLogCraving: () => void;
}

type Mood = 'rough' | 'okay' | 'good';

export function DoseModal({ onClose, onLogCraving }: DoseModalProps) {
  const preferredUnit = usePreferences((s) => s.unit);
  const setUnit = usePreferences((s) => s.setUnit);

  const [input, setInput] = useState('');
  const [unit, setLocalUnit] = useState<Unit>(preferredUnit);
  const [selectedTime, setSelectedTime] = useState<Date>(() => new Date());
  const [mood, setMood] = useState<Mood | undefined>(undefined);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Keep local unit in sync with preference on mount
  useEffect(() => {
    setLocalUnit(preferredUnit);
  }, [preferredUnit]);

  function handleKey(key: string) {
    setInput((prev) => applyNumpadKey(prev, key));
  }

  function handleUnitToggle(newUnit: Unit) {
    setLocalUnit(newUnit);
    setUnit(newUnit);
  }

  function handleMoodToggle(tag: Mood) {
    setMood((prev) => (prev === tag ? undefined : tag));
  }

  // Format Date as HH:MM for <input type="time">
  function toTimeString(date: Date): string {
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  function handleTimeChange(e: React.ChangeEvent<HTMLInputElement>) {
    const [hours, minutes] = e.target.value.split(':').map(Number);
    const updated = new Date(selectedTime);
    updated.setHours(hours, minutes, 0, 0);
    setSelectedTime(updated);
  }

  async function handleConfirm() {
    if (isSaving) return;
    const amount = parseFloat(input);
    if (isNaN(amount) || amount <= 0 || input === '' || input === '.') return;

    setIsSaving(true);

    try {
      // Read fresh preferences at confirm time (Pitfall 6)
      const { unit: confirmedUnit, capsuleWeight } = usePreferences.getState();
      const gramsEquivalent =
        confirmedUnit === 'grams' ? amount : amount * capsuleWeight;

      await db.doses.add({
        amount,
        unit: confirmedUnit,
        gramsEquivalent,
        timestamp: selectedTime.toISOString(),
        mood,
      });

      await evaluateMilestones();

      const label =
        confirmedUnit === 'grams'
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

  const moodTags: { label: string; value: Mood }[] = [
    { label: 'Rough', value: 'rough' },
    { label: 'Okay', value: 'okay' },
    { label: 'Good', value: 'good' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-green-50 flex flex-col"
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

        {/* Unit toggle */}
        <div className="flex gap-2">
          {(['grams', 'capsules'] as Unit[]).map((u) => (
            <button
              key={u}
              onClick={() => handleUnitToggle(u)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                unit === u
                  ? 'bg-green-600 text-white border-green-600'
                  : 'bg-white text-gray-600 border-gray-300'
              }`}
            >
              {u === 'grams' ? 'Grams' : 'Capsules'}
            </button>
          ))}
        </div>

        {/* Time picker */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">Time:</span>
          <input
            type="time"
            value={toTimeString(selectedTime)}
            onChange={handleTimeChange}
            className="border border-gray-300 rounded-lg px-2 py-1 text-sm"
          />
        </div>

        {/* Mood tags */}
        <div className="flex gap-2">
          {moodTags.map(({ label, value }) => (
            <button
              key={value}
              onClick={() => handleMoodToggle(value)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                mood === value
                  ? 'bg-green-600 text-white border-green-600'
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
          className="bg-green-600 text-white rounded-xl py-4 text-lg font-medium w-full disabled:opacity-40 disabled:cursor-not-allowed active:bg-green-700"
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
          <div className="bg-green-600 text-white text-xl font-semibold px-8 py-5 rounded-2xl shadow-lg">
            {toastMessage}
          </div>
        </div>
      )}
    </div>
  );
}
