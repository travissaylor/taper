'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CalendarGrid } from '@/components/CalendarGrid';
import { useMonthEntries } from '@/hooks/useMonthEntries';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function HistoryPage() {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());

  const { daysWithEntries, isLoading } = useMonthEntries(currentYear, currentMonth);
  const router = useRouter();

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
    router.push(`/history/${dateStr}`);
  }

  return (
    <main className="bg-green-50 min-h-screen">
    <div className="max-w-md sm:max-w-lg mx-auto px-4 py-6">
      {/* Month navigation header */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={goToPrevMonth}
          className="p-2 rounded-lg text-gray-600 active:bg-gray-100 transition-colors"
          aria-label="Previous month"
        >
          ‹
        </button>
        <h1 className="text-lg font-semibold text-green-800">
          {MONTH_NAMES[currentMonth]} {currentYear}
        </h1>
        <button
          onClick={goToNextMonth}
          className="p-2 rounded-lg text-gray-600 active:bg-gray-100 transition-colors"
          aria-label="Next month"
        >
          ›
        </button>
      </div>

      {/* Calendar grid */}
      {isLoading ? (
        <div className="w-full h-48 flex items-center justify-center text-gray-400 text-sm">
          Loading...
        </div>
      ) : (
        <CalendarGrid
          year={currentYear}
          month={currentMonth}
          daysWithEntries={daysWithEntries}
          onSelectDay={handleSelectDay}
        />
      )}
    </div>
    </main>
  );
}
