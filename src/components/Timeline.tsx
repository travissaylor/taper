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

const MOOD_LABELS: Record<string, string> = {
  rough: 'Rough',
  okay: 'Okay',
  good: 'Good',
};

export function Timeline({ doses, cravings }: TimelineProps) {
  const entries: TimelineEntry[] = [
    ...doses.map((d) => ({ kind: 'dose' as const, entry: d, timestamp: d.timestamp })),
    ...cravings.map((c) => ({ kind: 'craving' as const, entry: c, timestamp: c.timestamp })),
  ].sort((a, b) => (b.timestamp > a.timestamp ? 1 : -1));

  if (entries.length === 0) {
    return (
      <div className="text-center py-12 animate-fade-up">
        <div className="text-3xl mb-3 opacity-30">○</div>
        <p className="text-green-600 text-sm font-medium">Your day is a clean slate</p>
        <p className="text-green-400 text-xs mt-1">Tap a button below when you&apos;re ready</p>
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
              <span className="text-green-500 text-lg leading-none">●</span>
              <div className="flex-1">
                <span className="text-green-800 font-medium">
                  {dose.amount}{unitAbbrev}
                </span>
                {dose.mood && (
                  <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-600">
                    {MOOD_LABELS[dose.mood] ?? dose.mood}
                  </span>
                )}
              </div>
              <span className="text-sm text-gray-400">{formatTimeOfDay(dose.timestamp)}</span>
            </div>
          );
        } else {
          const craving = item.entry as Craving;
          return (
            <div key={`craving-${craving.id ?? idx}`} className={`flex items-center gap-3 py-3 animate-fade-up ${staggerClass}`}>
              <span className="text-green-400 text-lg leading-none">○</span>
              <div className="flex-1">
                <span className="text-green-600">Craving resisted</span>
                {craving.intensity != null && (
                  <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-green-50 text-green-500">
                    {craving.intensity}/5
                  </span>
                )}
              </div>
              <span className="text-sm text-gray-400">{formatTimeOfDay(craving.timestamp)}</span>
            </div>
          );
        }
      })}
    </div>
  );
}
