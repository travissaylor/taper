'use client';

import { useState } from 'react';
import { CalendarGrid } from '@/components/CalendarGrid';
import { EntryCard } from '@/components/EntryCard';
import { useMonthEntries } from '@/hooks/useMonthEntries';
import { useDayEntries } from '@/hooks/useDayEntries';
import { usePreferences } from '@/lib/store';
import { useHasMounted } from '@/hooks/useHasMounted';
import { formatDateSegment } from '@/lib/dateUtils';
import type { Dose, Craving } from '@/lib/db';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function DayEntriesSection({ dateStr }: { dateStr: string }) {
  const data = useDayEntries(dateStr);
  const unit = usePreferences((s) => s.unit);
  const capsuleWeight = usePreferences((s) => s.capsuleWeight);
  const hasMounted = useHasMounted();
  const displayUnit = hasMounted ? unit : 'grams';
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  // Format date header: "March 11" (no year)
  const [year, month, day] = dateStr.split('-').map(Number);
  const headerDate = new Date(year, month - 1, day);
  const dateLabel = headerDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });

  if (data === undefined) {
    return <div className="mt-4 text-center text-stone-400 text-sm py-4">Loading...</div>;
  }

  const { doses, cravings } = data;

  // Daily total using gramsEquivalent (avoids mixed-unit pitfall)
  const totalGrams = doses.reduce((sum, d) => sum + d.gramsEquivalent, 0);
  const displayTotal = displayUnit === 'grams'
    ? `${totalGrams.toFixed(1)}g`
    : `${Math.round(totalGrams / capsuleWeight)} caps`;

  // Interleave and sort newest first (per user decision)
  type EntryItem = { kind: 'dose'; entry: Dose } | { kind: 'craving'; entry: Craving };
  const entries: EntryItem[] = [
    ...doses.map((d): EntryItem => ({ kind: 'dose', entry: d })),
    ...cravings.map((c): EntryItem => ({ kind: 'craving', entry: c })),
  ].sort((a, b) => b.entry.timestamp.localeCompare(a.entry.timestamp));

  return (
    <div className="mt-4">
      {/* Date + daily total header */}
      <div className="flex items-baseline justify-between mb-3">
        <h2 className="text-base font-semibold text-stone-900">{dateLabel}</h2>
        {doses.length > 0 && (
          <span className="text-sm text-stone-500">{displayTotal}</span>
        )}
      </div>

      {entries.length === 0 ? (
        <p className="text-center text-stone-400 text-sm py-8">No entries</p>
      ) : (
        <div className="flex flex-col gap-2">
          {entries.map((item) => {
            const key = `${item.kind}-${item.entry.id}`;
            return (
              <EntryCard
                key={key}
                entry={item.entry}
                kind={item.kind}
                isExpanded={expandedKey === key}
                onExpand={() => setExpandedKey(key)}
                onCollapse={() => setExpandedKey(null)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function HistoryPage() {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());

  const todayStr = formatDateSegment(new Date());
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  const { daysWithEntries, isLoading } = useMonthEntries(currentYear, currentMonth);

  function goToPrevMonth() {
    if (currentMonth === 0) {
      setCurrentYear((y) => y - 1);
      setCurrentMonth(11);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  }

  function goToNextMonth() {
    if (currentMonth === 11) {
      setCurrentYear((y) => y + 1);
      setCurrentMonth(0);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  }

  function handleSelectDay(dateStr: string) {
    setSelectedDate(dateStr);
  }

  return (
    <main className="bg-white min-h-screen">
    <div className="max-w-md sm:max-w-lg mx-auto px-4 py-6">
      {/* Month navigation header */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={goToPrevMonth}
          className="p-2 rounded-lg text-gray-600 active:bg-gray-100 active:scale-90 transition-all duration-100"
          aria-label="Previous month"
        >
          ‹
        </button>
        <h1 className="text-lg font-semibold text-stone-900">
          {MONTH_NAMES[currentMonth]} {currentYear}
        </h1>
        <button
          onClick={goToNextMonth}
          className="p-2 rounded-lg text-gray-600 active:bg-gray-100 active:scale-90 transition-all duration-100"
          aria-label="Next month"
        >
          ›
        </button>
      </div>

      {/* Calendar grid */}
      {isLoading ? (
        <div className="w-full h-48 flex items-center justify-center text-stone-300 text-sm">
          <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" opacity="0.3" />
            <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      ) : (
        <CalendarGrid
          year={currentYear}
          month={currentMonth}
          daysWithEntries={daysWithEntries}
          onSelectDay={handleSelectDay}
          selectedDay={selectedDate}
        />
      )}

      {/* Inline entry display for selected day */}
      <DayEntriesSection dateStr={selectedDate} />
    </div>
    </main>
  );
}
