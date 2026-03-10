'use client';

import { useState } from 'react';
import { db, type Dose, type Craving } from '@/lib/db';
import { usePreferences } from '@/lib/store';

interface EntryEditFormProps {
  entry: Dose | Craving;
  type: 'dose' | 'craving';
  onClose: () => void;
}

const MOOD_OPTIONS: Array<{ value: Dose['mood']; label: string; activeClass: string }> = [
  { value: 'rough', label: 'Rough', activeClass: 'bg-rose-500 text-white border-rose-500' },
  { value: 'okay', label: 'Okay', activeClass: 'bg-amber-500 text-white border-amber-500' },
  { value: 'good', label: 'Good', activeClass: 'bg-green-600 text-white border-green-600' },
];

/**
 * Inline edit/delete form for a dose or craving entry.
 * Renders fields appropriate to the entry type.
 */
export function EntryEditForm({ entry, type, onClose }: EntryEditFormProps) {
  const isDose = type === 'dose';
  const dose = isDose ? (entry as Dose) : null;
  const craving = !isDose ? (entry as Craving) : null;
  const capsuleWeight = usePreferences((s) => s.capsuleWeight);

  const [isSaving, setIsSaving] = useState(false);

  // Dose fields
  const [amount, setAmount] = useState(dose?.amount ?? 0);
  const [timeValue, setTimeValue] = useState(() => {
    if (!dose) return '';
    const d = new Date(dose.timestamp);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  });
  const [mood, setMood] = useState<Dose['mood']>(dose?.mood);

  // Craving fields
  const [intensity, setIntensity] = useState<Craving['intensity']>(craving?.intensity);

  async function handleSave() {
    if (isSaving) return;
    setIsSaving(true);

    try {
      if (isDose && dose) {
        // Reconstruct the timestamp with the new time value
        const existingDate = new Date(dose.timestamp);
        if (timeValue) {
          const [hours, minutes] = timeValue.split(':').map(Number);
          existingDate.setHours(hours, minutes, 0, 0);
        }
        const updatedTimestamp = existingDate.toISOString();

        await db.doses.update(dose.id, {
          amount,
          gramsEquivalent: dose.unit === 'grams' ? amount : amount * capsuleWeight,
          timestamp: updatedTimestamp,
          mood,
        });
      } else if (craving) {
        await db.cravings.update(craving.id, { intensity });
      }
      onClose();
    } catch {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm('Delete this entry? This can\'t be undone.');
    if (!confirmed) return;

    try {
      if (isDose && dose) {
        await db.doses.delete(dose.id);
      } else if (craving) {
        await db.cravings.delete(craving.id);
      }
      onClose();
    } catch {
      // Entry may already be deleted
    }
  }

  return (
    <div className="mt-2 p-4 bg-green-50/50 border border-green-100 rounded-xl space-y-4">
      {isDose && dose ? (
        <>
          {/* Amount field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Amount ({dose.unit})
            </label>
            <input
              type="number"
              min={0}
              step={dose.unit === 'grams' ? 0.1 : 1}
              value={amount}
              onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
              aria-label="amount"
            />
          </div>

          {/* Time field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Time
            </label>
            <input
              type="time"
              value={timeValue}
              onChange={(e) => setTimeValue(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
              aria-label="time"
            />
          </div>

          {/* Mood field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mood
            </label>
            <div className="flex gap-2">
              {MOOD_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setMood(opt.value === mood ? undefined : opt.value)}
                  className={[
                    'flex-1 py-2.5 rounded-full text-sm border transition-colors',
                    mood === opt.value
                      ? opt.activeClass
                      : 'bg-white text-gray-600 border-gray-300',
                  ].join(' ')}
                  aria-label={`mood-${opt.value}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </>
      ) : (
        /* Craving: intensity field */
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Intensity
          </label>
          <div className="flex gap-2">
            {([1, 2, 3, 4, 5] as const).map((level) => (
              <button
                key={level}
                onClick={() => setIntensity(intensity === level ? undefined : level)}
                className={[
                  'flex-1 py-1.5 rounded-lg text-sm border transition-colors',
                  intensity === level
                    ? 'bg-amber-500 text-white border-amber-500'
                    : 'bg-white text-gray-600 border-gray-300',
                ].join(' ')}
                aria-label={`intensity-${level}`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex gap-2 pt-1">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="flex-1 py-3 bg-green-600 text-white rounded-lg text-sm font-medium active:bg-green-700 transition-colors disabled:opacity-40"
        >
          Save
        </button>
        <button
          onClick={onClose}
          className="flex-1 py-3 bg-white text-gray-600 border border-gray-300 rounded-lg text-sm font-medium active:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleDelete}
          className="py-3 px-4 bg-red-500 text-white rounded-lg text-sm font-medium active:bg-red-700 transition-colors"
          aria-label="delete"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
