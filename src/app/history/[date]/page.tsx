'use client';

import { use, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Dose, type Craving } from '@/lib/db';
import { EntryEditForm } from '@/components/EntryEditForm';

interface DayDetailPageProps {
  params: Promise<{ date: string }>;
}

type EntryItem =
  | { kind: 'dose'; entry: Dose }
  | { kind: 'craving'; entry: Craving };

function formatDateDisplay(dateStr: string): string {
  // dateStr is "YYYY-MM-DD"
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatTime(isoTimestamp: string): string {
  const d = new Date(isoTimestamp);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

function getAdjacentDate(dateStr: string, delta: number): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  d.setDate(d.getDate() + delta);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}

function isValidDateParam(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  return d.getFullYear() === year && d.getMonth() === month - 1 && d.getDate() === day;
}

export default function DayDetailPage({ params }: DayDetailPageProps) {
  const { date } = use(params);
  const router = useRouter();

  const [editingKey, setEditingKey] = useState<string | null>(null);

  const validDate = isValidDateParam(date);

  // Compute ISO bounds for the day
  const { startISO, endISO } = useMemo(() => {
    if (!validDate) return { startISO: '', endISO: '' };
    const [year, month, day] = date.split('-').map(Number);
    const start = new Date(year, month - 1, day, 0, 0, 0, 0);
    const end = new Date(year, month - 1, day, 23, 59, 59, 999);
    return { startISO: start.toISOString(), endISO: end.toISOString() };
  }, [date, validDate]);

  const data = useLiveQuery(async () => {
    const [doses, cravings] = await Promise.all([
      db.doses.where('timestamp').between(startISO, endISO, true, true).toArray(),
      db.cravings.where('timestamp').between(startISO, endISO, true, true).toArray(),
    ]);
    return { doses, cravings };
  }, [startISO, endISO]);

  if (!validDate) {
    return (
      <main className="bg-green-50 min-h-screen">
        <div className="max-w-md sm:max-w-lg mx-auto px-4 py-6 text-center">
          <p className="text-gray-500 mb-4">Invalid date</p>
          <button
            onClick={() => router.push('/history')}
            className="text-sm text-green-600 underline"
          >
            Back to calendar
          </button>
        </div>
      </main>
    );
  }

  if (data === undefined) {
    return (
      <main className="bg-green-50 min-h-screen">
        <div className="max-w-md sm:max-w-lg mx-auto px-4 py-6 flex items-center justify-center h-32 text-gray-400">
          Loading...
        </div>
      </main>
    );
  }

  const { doses, cravings } = data;

  // Interleave and sort chronologically
  const items: EntryItem[] = [
    ...doses.map((e): EntryItem => ({ kind: 'dose', entry: e })),
    ...cravings.map((e): EntryItem => ({ kind: 'craving', entry: e })),
  ].sort((a, b) => a.entry.timestamp.localeCompare(b.entry.timestamp));

  // Daily total grams
  const totalGrams = doses.reduce((sum, d) => sum + d.gramsEquivalent, 0);

  const prevDate = getAdjacentDate(date, -1);
  const nextDate = getAdjacentDate(date, 1);

  return (
    <main className="bg-green-50 min-h-screen">
    <div className="max-w-md sm:max-w-lg mx-auto px-4 py-6">
      {/* Top navigation row */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => router.push('/history')}
          className="text-sm text-gray-500 underline"
          aria-label="back to calendar"
        >
          ← Calendar
        </button>
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push(`/history/${prevDate}`)}
            className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-500 active:text-gray-700 rounded-lg active:bg-gray-100 transition-colors"
            aria-label="previous day"
          >
            ‹
          </button>
          <button
            onClick={() => router.push(`/history/${nextDate}`)}
            className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-500 active:text-gray-700 rounded-lg active:bg-gray-100 transition-colors"
            aria-label="next day"
          >
            ›
          </button>
        </div>
      </div>

      {/* Date header */}
      <div className="mb-4">
        <h1 className="text-lg font-semibold text-green-800">{formatDateDisplay(date)}</h1>
        {doses.length > 0 && (
          <p className="text-sm text-gray-500 mt-0.5">
            Total: {totalGrams % 1 === 0 ? totalGrams : totalGrams.toFixed(2)}g
          </p>
        )}
      </div>

      {/* Entry list */}
      {items.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p>No entries on this day</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => {
            const key = `${item.kind}-${item.entry.id}`;
            const isEditing = editingKey === key;

            return (
              <li key={key} className="bg-white border border-green-100 rounded-xl overflow-hidden">
                <button
                  className="w-full text-left px-4 py-3 flex items-center gap-3 active:bg-gray-50 transition-colors"
                  onClick={() => setEditingKey(isEditing ? null : key)}
                  aria-label={`edit ${item.kind} entry`}
                >
                  {/* Prefix symbol */}
                  <span className={`text-lg leading-none ${item.kind === 'dose' ? 'text-green-500' : 'text-amber-400'}`}>
                    {item.kind === 'dose' ? '●' : '○'}
                  </span>

                  <div className="flex-1 min-w-0">
                    {item.kind === 'dose' ? (
                      <div>
                        <span className="font-medium text-sm text-green-800">
                          {(item.entry as Dose).amount} {(item.entry as Dose).unit}
                        </span>
                        {(item.entry as Dose).mood === 'rough' && (
                          <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-rose-50 text-rose-600">Rough</span>
                        )}
                        {(item.entry as Dose).mood === 'okay' && (
                          <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-amber-50 text-amber-600">Okay</span>
                        )}
                        {(item.entry as Dose).mood === 'good' && (
                          <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-600">Good</span>
                        )}
                      </div>
                    ) : (
                      <div>
                        <span className="font-medium text-sm text-amber-700">
                          Craving resisted
                        </span>
                        {(item.entry as Craving).intensity && (
                          <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-amber-50 text-amber-600">
                            {(item.entry as Craving).intensity}/5
                          </span>
                        )}
                      </div>
                    )}
                    <p className="text-xs text-gray-400 mt-0.5">
                      {formatTime(item.entry.timestamp)}
                    </p>
                  </div>

                  <span className="text-gray-300 text-sm">{isEditing ? '▲' : '▼'}</span>
                </button>

                {isEditing && (
                  <div className="px-4 pb-4">
                    <EntryEditForm
                      entry={item.entry}
                      type={item.kind}
                      onClose={() => setEditingKey(null)}
                    />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
    </main>
  );
}
