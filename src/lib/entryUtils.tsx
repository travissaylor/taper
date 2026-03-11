'use client';

import type { Dose, Craving } from '@/lib/db';
import type { Unit } from '@/lib/store';

const MOOD_CONFIG: Record<string, { label: string; bg: string; text: string }> = {
  rough: { label: 'Rough', bg: 'bg-rose-50', text: 'text-rose-600' },
  okay: { label: 'Okay', bg: 'bg-stone-100', text: 'text-stone-600' },
  good: { label: 'Good', bg: 'bg-teal-100', text: 'text-teal-700' },
};

/**
 * Render a colored badge for dose mood.
 * Handles float 0-1 (new) and legacy string values.
 */
export function renderMoodBadge(mood: Dose['mood']): React.ReactNode {
  if (mood === undefined || mood === null) return null;

  if (typeof mood === 'number') {
    // Float mood value — display as colored dot based on range
    let bg: string;
    let text: string;
    let label: string;
    if (mood < 0.33) {
      bg = 'bg-rose-50';
      text = 'text-rose-600';
      label = 'Rough';
    } else if (mood <= 0.66) {
      bg = 'bg-stone-100';
      text = 'text-stone-600';
      label = 'Okay';
    } else {
      bg = 'bg-teal-100';
      text = 'text-teal-700';
      label = 'Good';
    }
    return (
      <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${bg} ${text}`}>
        {label}
      </span>
    );
  }

  // Legacy string mood
  const config = MOOD_CONFIG[mood as string];
  if (!config) return null;
  return (
    <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${config.bg} ${config.text}`}>
      {config.label}
    </span>
  );
}

/**
 * Render a badge for craving intensity.
 * Handles float 0-1 (new, shown as percentage) and legacy 1-5 integer values.
 */
export function renderIntensityBadge(intensity: Craving['intensity']): React.ReactNode {
  if (intensity == null) return null;

  if (typeof intensity === 'number' && intensity >= 0 && intensity <= 1) {
    // New float value — display as percentage
    return (
      <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-stone-100 text-stone-500">
        {Math.round(intensity * 100)}%
      </span>
    );
  }

  // Legacy integer value (1–5)
  return (
    <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-stone-100 text-stone-500">
      {intensity}/5
    </span>
  );
}

/**
 * Format a timestamp as a human-readable time of day (e.g. "2:30 PM").
 */
export function formatTimeOfDay(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

/**
 * Display a dose amount in the current preference unit.
 * Always uses the preference unit (not the as-logged unit).
 */
export function formatDoseForDisplay(dose: Dose, prefUnit: Unit, capsuleWeight: number): string {
  if (prefUnit === 'grams') {
    return `${dose.gramsEquivalent.toFixed(1)}g`;
  }
  // capsules
  return `${Math.round(dose.gramsEquivalent / capsuleWeight)} caps`;
}
