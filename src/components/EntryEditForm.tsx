'use client';

import { useState } from 'react';
import { db, type Dose, type Craving } from '@/lib/db';
import { usePreferences } from '@/lib/store';
import { GradientSlider } from './GradientSlider';

const MOOD_COLORS = ['#ef4444', '#eab308', '#22c55e'];
const INTENSITY_COLORS = ['#22c55e', '#eab308', '#ef4444'];

interface EntryEditFormProps {
  entry: Dose | Craving;
  type: 'dose' | 'craving';
  onClose: () => void;
}

/**
 * Convert legacy string mood to float (approximate mapping).
 */
function legacyMoodToFloat(mood: unknown): number | undefined {
  if (typeof mood === 'number') return mood;
  if (mood === 'rough') return 0.15;
  if (mood === 'okay') return 0.5;
  if (mood === 'good') return 0.85;
  return undefined;
}

/**
 * Convert legacy integer intensity (1–5) to float (0–1).
 */
function legacyIntensityToFloat(intensity: unknown): number | undefined {
  if (typeof intensity === 'number') {
    if (intensity >= 0 && intensity <= 1) return intensity;
    // Legacy 1-5 range
    return intensity / 5;
  }
  return undefined;
}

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
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  // Dose fields
  const [amount, setAmount] = useState(dose?.amount ?? 0);
  const [timeValue, setTimeValue] = useState(() => {
    if (!dose) return '';
    const d = new Date(dose.timestamp);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  });
  const [mood, setMood] = useState<number | undefined>(() => legacyMoodToFloat(dose?.mood));

  // Craving fields
  const [intensity, setIntensity] = useState<number | undefined>(() =>
    legacyIntensityToFloat(craving?.intensity)
  );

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
    <div className="mt-2 p-4 bg-stone-50/50 border border-stone-200 rounded-lg space-y-4">
      {isDose && dose ? (
        <>
          {/* Amount field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Amount ({dose.unit})
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={(e) => { const val = e.target.value.replace(',', '.'); setAmount(parseFloat(val) || 0); }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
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
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
              aria-label="time"
            />
          </div>

          {/* Mood field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mood (optional)
            </label>
            <GradientSlider
              value={mood ?? 0.5}
              onChange={(v) => setMood(v)}
              colors={MOOD_COLORS}
              aria-label="mood slider"
            />
          </div>
        </>
      ) : (
        /* Craving: intensity field */
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Intensity (optional)
          </label>
          <GradientSlider
            value={intensity ?? 0.5}
            onChange={(v) => setIntensity(v)}
            colors={INTENSITY_COLORS}
            aria-label="intensity slider"
          />
        </div>
      )}

      {/* Action buttons */}
      {confirmingDelete ? (
        <div className="flex items-center gap-2 pt-1">
          <span className="flex-1 text-sm text-stone-700">Delete this entry?</span>
          <button
            onClick={() => setConfirmingDelete(false)}
            className="py-3 px-4 bg-white text-gray-600 border border-gray-300 rounded-lg text-sm font-medium active:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleDelete}
            className="py-3 px-4 bg-red-500 text-white rounded-lg text-sm font-medium active:bg-red-700 transition-colors"
            aria-label="confirm delete"
          >
            Delete
          </button>
        </div>
      ) : (
        <div className="flex gap-2 pt-1">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex-1 py-3 bg-teal-600 text-white rounded-lg text-sm font-medium active:bg-teal-700 transition-colors disabled:opacity-40"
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
            onClick={() => setConfirmingDelete(true)}
            className="py-3 px-4 bg-red-500 text-white rounded-lg text-sm font-medium active:bg-red-700 transition-colors"
            aria-label="delete"
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
