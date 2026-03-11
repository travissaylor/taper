'use client';

import { formatDateSegment } from '@/lib/dateUtils';

interface CalendarGridProps {
  year: number;
  month: number;
  daysWithEntries: Set<string>;
  onSelectDay: (dateStr: string) => void;
  selectedDay?: string;
}

const DAY_HEADERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/**
 * Monthly calendar grid with dot indicators for days with entries.
 * Dots only — no color coding by amount (non-judgmental design).
 */
export function CalendarGrid({
  year,
  month,
  daysWithEntries,
  onSelectDay,
  selectedDay,
}: CalendarGridProps) {
  const today = new Date();
  const todayStr = formatDateSegment(today);

  // Build the grid
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startDayOfWeek = firstDay.getDay(); // 0 = Sunday

  // Create array of day numbers with leading nulls for padding
  const cells: (number | null)[] = [
    ...Array(startDayOfWeek).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  // Chunk into weeks of 7
  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  // Pad last week to 7 cells
  const lastWeek = weeks[weeks.length - 1];
  while (lastWeek.length < 7) {
    lastWeek.push(null);
  }

  return (
    <div className="w-full select-none">
      {/* Day header row */}
      <div className="grid grid-cols-7 mb-1">
        {DAY_HEADERS.map((d, i) => (
          <div
            key={i}
            className="text-center text-xs font-semibold text-stone-600 py-1"
          >
            {d}
          </div>
        ))}
      </div>

      {/* Week rows */}
      {weeks.map((week, wi) => (
        <div key={wi} className="grid grid-cols-7">
          {week.map((day, di) => {
            if (day === null) {
              return <div key={di} className="aspect-square" />;
            }

            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const hasEntries = daysWithEntries.has(dateStr);
            const isToday = dateStr === todayStr;
            const isSelected = selectedDay === dateStr;

            return (
              <button
                key={di}
                onClick={() => onSelectDay(dateStr)}
                className={[
                  'aspect-square min-h-[44px] flex flex-col items-center justify-center',
                  'rounded-full text-sm transition-colors',
                  'active:scale-90 transition-transform duration-100',
                  isSelected ? 'bg-teal-600 text-white' : '',
                  isToday && !isSelected ? 'ring-2 ring-teal-600' : '',
                ].join(' ')}
                aria-label={`${MONTH_NAMES[month]} ${day}, ${year}${hasEntries ? ', has entries' : ''}`}
              >
                <span className={isSelected ? 'font-bold text-white' : isToday ? 'font-bold text-stone-900' : 'font-medium text-stone-800'}>{day}</span>
                {hasEntries ? (
                  <span className={`w-1.5 h-1.5 rounded-full mt-0.5 ${isSelected ? 'bg-white opacity-70' : 'bg-teal-500'}`} />
                ) : (
                  <span className="w-1.5 h-1.5 mt-0.5" />
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
