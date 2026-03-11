'use client';

import type { Dose, Craving } from '@/lib/db';

interface TimelineProps {
  doses: Dose[];
  cravings: Craving[];
}

type TimelineEntry =
  | { kind: 'dose'; entry: Dose; timestamp: string }
  | { kind: 'craving'; entry: Craving; timestamp: string };

function formatTimeOfDay(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

const MOOD_CONFIG: Record<string, { label: string; bg: string; text: string }> = {
  rough: { label: 'Rough', bg: 'bg-rose-50', text: 'text-rose-600' },
  okay: { label: 'Okay', bg: 'bg-stone-100', text: 'text-stone-600' },
  good: { label: 'Good', bg: 'bg-teal-100', text: 'text-teal-700' },
};

function renderMoodBadge(mood: Dose['mood']) {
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

function renderIntensityBadge(intensity: Craving['intensity']) {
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

export function Timeline({ doses, cravings }: TimelineProps) {
  const entries: TimelineEntry[] = [
    ...doses.map((d) => ({ kind: 'dose' as const, entry: d, timestamp: d.timestamp })),
    ...cravings.map((c) => ({ kind: 'craving' as const, entry: c, timestamp: c.timestamp })),
  ].sort((a, b) => (b.timestamp > a.timestamp ? 1 : -1));

  if (entries.length === 0) {
    return (
      <div className="text-center py-12 animate-fade-up">
        <div className="text-3xl mb-3 opacity-30">○</div>
        <p className="text-teal-600 text-sm font-medium">Your day is a clean slate</p>
        <p className="text-stone-500 text-xs mt-1">Tap a button below when you&apos;re ready</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col divide-y divide-gray-100">
      {entries.map((item, idx) => {
        const staggerClass = idx < 5 ? `stagger-${idx + 1}` : '';
        if (item.kind === 'dose') {
          const dose = item.entry as Dose;
          const unitAbbrev = dose.unit === 'grams' ? 'g' : 'caps';
          return (
            <div key={`dose-${dose.id ?? idx}`} className={`flex items-center gap-3 py-3 animate-fade-up ${staggerClass}`}>
              <span className="text-teal-500 text-lg leading-none">●</span>
              <div className="flex-1">
                <span className="text-stone-900 font-medium">
                  {dose.amount}{unitAbbrev}
                </span>
                {renderMoodBadge(dose.mood)}
              </div>
              <span className="text-sm text-stone-500">{formatTimeOfDay(dose.timestamp)}</span>
            </div>
          );
        } else {
          const craving = item.entry as Craving;
          return (
            <div key={`craving-${craving.id ?? idx}`} className={`flex items-center gap-3 py-3 animate-fade-up ${staggerClass}`}>
              <span className="text-stone-400 text-lg leading-none">○</span>
              <div className="flex-1">
                <span className="text-stone-600">Craving resisted</span>
                {renderIntensityBadge(craving.intensity)}
              </div>
              <span className="text-sm text-stone-500">{formatTimeOfDay(craving.timestamp)}</span>
            </div>
          );
        }
      })}
    </div>
  );
}
