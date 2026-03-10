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
          className="p-2 rounded-lg text-gray-600 active:bg-gray-100 active:scale-90 transition-all duration-100"
          aria-label="Previous month"
        >
          ‹
        </button>
        <h1 className="text-lg font-semibold text-green-800">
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
        <div className="w-full h-48 flex items-center justify-center text-green-300 text-sm">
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
        />
      )}
    </div>
    </main>
  );
}
