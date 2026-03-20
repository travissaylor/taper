'use client';

import { useState, useMemo, useCallback, useRef } from 'react';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Plus,
  Pencil,
  Sun,
  Clock,
  Moon,
  TrendingDown,
  BadgeCheck,
} from 'lucide-react';
import { db } from '@/lib/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { usePreferences } from '@/lib/store';
import { useHasMounted } from '@/hooks/useHasMounted';
import { useMonthDoseData } from '@/hooks/useMonthDoseData';
import { useDayEntries } from '@/hooks/useDayEntries';
import { computeDailyTarget } from '@/lib/taperCalc';
import type { TaperPlan } from '@/lib/taperCalc';
import type { Dose } from '@/lib/db';
import { formatDateSegment } from '@/lib/dateUtils';
import { sanitizeDecimalInput } from '@/lib/inputUtils';
import { UnitToggle } from '@/components/UnitToggle';
import { TopAppBar } from '@/components/TopAppBar';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const DAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase();
}

function getTimeOfDay(iso: string): { label: string; Icon: typeof Sun; bgClass: string; textClass: string } {
  const hour = new Date(iso).getHours();
  if (hour < 12) return { label: 'Morning dose', Icon: Sun, bgClass: 'bg-primary-container/30', textClass: 'text-primary' };
  if (hour < 17) return { label: 'Afternoon dose', Icon: Clock, bgClass: 'bg-secondary-container/30', textClass: 'text-secondary' };
  return { label: 'Evening dose', Icon: Moon, bgClass: 'bg-tertiary-container/30', textClass: 'text-tertiary' };
}

// ---------- Inline Edit Form for a dose ----------

function DoseEditForm({ dose, onClose }: { dose: Dose; onClose: () => void }) {
  const capsuleWeight = usePreferences((s) => s.capsuleWeight);
  const [amount, setAmount] = useState(String(dose.amount));
  const [timeValue, setTimeValue] = useState(() => {
    const d = new Date(dose.timestamp);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  });
  const [isSaving, setIsSaving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  async function handleSave() {
    if (isSaving) return;
    const parsed = parseFloat(amount);
    if (isNaN(parsed) || parsed <= 0) return;
    setIsSaving(true);
    try {
      const existingDate = new Date(dose.timestamp);
      if (timeValue) {
        const [hours, minutes] = timeValue.split(':').map(Number);
        existingDate.setHours(hours, minutes, 0, 0);
      }
      await db.doses.update(dose.id, {
        amount: parsed,
        gramsEquivalent: dose.unit === 'grams' ? parsed : parsed * capsuleWeight,
        timestamp: existingDate.toISOString(),
      });
      onClose();
    } catch {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    try {
      await db.doses.delete(dose.id);
      onClose();
    } catch { /* already deleted */ }
  }

  return (
    <div className="mt-3 p-4 bg-surface-container rounded-2xl space-y-3">
      <div className="flex gap-3">
        <div className="flex-1">
          <label className="block text-xs font-body uppercase tracking-wider text-on-surface-variant mb-1">Amount ({dose.unit})</label>
          <input
            type="text"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(sanitizeDecimalInput(e.target.value))}
            className="w-full px-3 py-2 bg-surface-container-lowest rounded-xl text-sm font-body outline-none focus:ring-1 focus:ring-outline-variant/20"
            aria-label="amount"
          />
        </div>
        <div className="flex-1">
          <label className="block text-xs font-body uppercase tracking-wider text-on-surface-variant mb-1">Time</label>
          <input
            type="time"
            value={timeValue}
            onChange={(e) => setTimeValue(e.target.value)}
            className="w-full px-3 py-2 bg-surface-container-lowest rounded-xl text-sm font-body outline-none focus:ring-1 focus:ring-outline-variant/20"
            aria-label="time"
          />
        </div>
      </div>
      {confirmingDelete ? (
        <div className="flex items-center gap-2">
          <span className="flex-1 text-sm text-on-surface-variant">Delete this dose?</span>
          <button onClick={() => setConfirmingDelete(false)} className="py-2 px-4 bg-surface-container-lowest text-on-surface-variant rounded-xl text-sm font-medium">Cancel</button>
          <button onClick={handleDelete} className="py-2 px-4 bg-error text-on-primary rounded-xl text-sm font-medium" aria-label="confirm delete">Delete</button>
        </div>
      ) : (
        <div className="flex gap-2">
          <button onClick={handleSave} disabled={isSaving} className="flex-1 py-2.5 bg-primary text-on-primary rounded-xl text-sm font-medium disabled:opacity-40">Save</button>
          <button onClick={onClose} className="flex-1 py-2.5 bg-surface-container-lowest text-on-surface-variant rounded-xl text-sm font-medium">Cancel</button>
          <button onClick={() => setConfirmingDelete(true)} className="py-2.5 px-4 bg-error text-on-primary rounded-xl text-sm font-medium" aria-label="delete">Delete</button>
        </div>
      )}
    </div>
  );
}

// ---------- Add Past Dose Form ----------

function AddPastDoseForm({ selectedDate, onClose }: { selectedDate: string; onClose: () => void }) {
  const unit = usePreferences((s) => s.unit);
  const hasMounted = useHasMounted();
  const displayUnit = hasMounted ? unit : 'grams';
  const unitLabel = displayUnit === 'grams' ? 'g' : 'caps';

  const [amount, setAmount] = useState('');
  const [dateValue, setDateValue] = useState(selectedDate);
  const [timeValue, setTimeValue] = useState(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  });
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit() {
    if (isSaving) return;
    const parsed = parseFloat(amount);
    if (isNaN(parsed) || parsed <= 0) return;
    setIsSaving(true);
    try {
      const { unit: currentUnit, capsuleWeight: cw } = usePreferences.getState();
      const gramsEquivalent = currentUnit === 'grams' ? parsed : parsed * cw;
      const [y, m, d] = dateValue.split('-').map(Number);
      const [hours, minutes] = timeValue.split(':').map(Number);
      const timestamp = new Date(y, m - 1, d, hours, minutes, 0, 0).toISOString();

      await db.doses.add({
        amount: parsed,
        unit: currentUnit,
        gramsEquivalent,
        timestamp,
      });
      onClose();
    } catch {
      setIsSaving(false);
    }
  }

  return (
    <div className="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/10 shadow-sm mb-3">
      <h4 className="font-headline text-base font-bold text-on-background mb-3">Add Past Dose</h4>
      <div className="mb-3">
        <UnitToggle />
      </div>
      <div className="flex gap-3 mb-3">
        <div className="flex-1">
          <label className="block text-xs font-body uppercase tracking-wider text-on-surface-variant mb-1">Amount ({unitLabel})</label>
          <input
            type="text"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(sanitizeDecimalInput(e.target.value))}
            placeholder="0.0"
            className="w-full px-3 py-2.5 bg-surface-container-highest rounded-xl text-sm font-body outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-outline-variant/20 transition-all"
            aria-label="dose amount"
          />
        </div>
      </div>
      <div className="flex gap-3 mb-4">
        <div className="flex-1">
          <label className="block text-xs font-body uppercase tracking-wider text-on-surface-variant mb-1">Date</label>
          <input
            type="date"
            value={dateValue}
            onChange={(e) => setDateValue(e.target.value)}
            className="w-full px-3 py-2.5 bg-surface-container-highest rounded-xl text-sm font-body outline-none focus:ring-1 focus:ring-outline-variant/20"
            aria-label="dose date"
          />
        </div>
        <div className="flex-1">
          <label className="block text-xs font-body uppercase tracking-wider text-on-surface-variant mb-1">Time</label>
          <input
            type="time"
            value={timeValue}
            onChange={(e) => setTimeValue(e.target.value)}
            className="w-full px-3 py-2.5 bg-surface-container-highest rounded-xl text-sm font-body outline-none focus:ring-1 focus:ring-outline-variant/20"
            aria-label="dose time"
          />
        </div>
      </div>
      <div className="flex gap-2">
        <button
          onClick={handleSubmit}
          disabled={isSaving || !amount || parseFloat(amount) <= 0}
          className="flex-1 py-2.5 bg-primary text-on-primary rounded-xl text-sm font-medium disabled:opacity-40"
        >
          Save Dose
        </button>
        <button onClick={onClose} className="flex-1 py-2.5 bg-surface-container text-on-surface-variant rounded-xl text-sm font-medium">
          Cancel
        </button>
      </div>
    </div>
  );
}

// ---------- Selected Day Detail ----------

function SelectedDayDetail({ dateStr, onRequestAddDose }: { dateStr: string; onRequestAddDose: () => void }) {
  const data = useDayEntries(dateStr);
  const unit = usePreferences((s) => s.unit);
  const capsuleWeight = usePreferences((s) => s.capsuleWeight);
  const hasMounted = useHasMounted();
  const displayUnit = hasMounted ? unit : 'grams';
  const unitLabel = displayUnit === 'grams' ? 'g' : 'caps';
  const [editingId, setEditingId] = useState<number | null>(null);

  const [year, month, day] = dateStr.split('-').map(Number);
  const headerDate = new Date(year, month - 1, day);
  const dateLabel = headerDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  if (data === undefined) {
    return <div className="mt-8 text-center text-on-surface-variant text-sm py-4">Loading...</div>;
  }

  const { doses } = data;
  const sortedDoses = [...doses].sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  const totalGrams = doses.reduce((sum, d) => sum + d.gramsEquivalent, 0);
  const displayTotal = displayUnit === 'grams'
    ? `${totalGrams.toFixed(1)}g`
    : `${Math.round(totalGrams / capsuleWeight)} caps`;

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-headline text-xl font-bold text-on-background">{dateLabel}</h2>
          {doses.length > 0 && (
            <p className="text-sm text-on-surface-variant mt-0.5">
              Total daily intake: <span className="text-primary font-bold">{displayTotal}</span>
            </p>
          )}
        </div>
        <button
          onClick={onRequestAddDose}
          className="bg-primary text-on-primary rounded-xl px-5 py-2.5 font-medium text-sm flex items-center gap-1.5 hover:bg-primary-dim active:scale-[0.98] transition-all"
        >
          <Plus className="w-4 h-4" />
          Add Past Dose
        </button>
      </div>

      {sortedDoses.length === 0 ? (
        <p className="text-center text-on-surface-variant text-sm py-8">No doses logged</p>
      ) : (
        <div className="flex flex-col gap-3">
          {sortedDoses.map((dose) => {
            const { label, Icon, bgClass, textClass } = getTimeOfDay(dose.timestamp);
            const doseDisplay = displayUnit === 'capsules' && capsuleWeight > 0
              ? `${Math.round((dose.gramsEquivalent / capsuleWeight) * 10) / 10}${unitLabel}`
              : `${(Math.round(dose.gramsEquivalent * 10) / 10)}${unitLabel}`;

            const isEditing = editingId === dose.id;

            return (
              <div key={dose.id}>
                <div className="bg-surface-container-lowest rounded-2xl p-5 flex items-center gap-4 border border-outline-variant/10 shadow-sm">
                  <div className={`w-12 h-12 rounded-xl ${bgClass} flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`w-5 h-5 ${textClass}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-body text-lg font-bold text-on-background">{doseDisplay}</p>
                    <p className="font-body text-sm text-on-surface-variant">
                      {label} &bull; {formatTime(dose.timestamp)}
                    </p>
                  </div>
                  <button
                    onClick={() => setEditingId(isEditing ? null : dose.id)}
                    className="text-on-surface-variant hover:text-primary transition-colors p-2"
                    aria-label="edit dose"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                </div>
                {isEditing && (
                  <DoseEditForm dose={dose} onClose={() => setEditingId(null)} />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ---------- Weekly Stats ----------

function useWeeklyStats() {
  const today = useMemo(() => new Date(), []);

  // Get doses from last 14 days for weekly comparison
  const startISO = useMemo(() => {
    const d = new Date(today);
    d.setDate(d.getDate() - 13);
    d.setHours(0, 0, 0, 0);
    return d.toISOString();
  }, [today]);

  const doses = useLiveQuery(
    () => db.doses.where('timestamp').aboveOrEqual(startISO).toArray(),
    [startISO]
  );

  // Get all doses for streak calculation
  const allDoses = useLiveQuery(() => db.doses.orderBy('timestamp').reverse().toArray());

  return useMemo(() => {
    if (!doses || !allDoses) return null;

    // Split into this week (last 7 days) and previous week (days 8-14)
    const now = today.getTime();
    const oneDay = 24 * 60 * 60 * 1000;
    const sevenDaysAgo = now - 7 * oneDay;
    const fourteenDaysAgo = now - 14 * oneDay;

    let thisWeekTotal = 0;
    let lastWeekTotal = 0;

    for (const dose of doses) {
      const t = new Date(dose.timestamp).getTime();
      if (t >= sevenDaysAgo) {
        thisWeekTotal += dose.gramsEquivalent;
      } else if (t >= fourteenDaysAgo) {
        lastWeekTotal += dose.gramsEquivalent;
      }
    }

    const weeklyChange = lastWeekTotal > 0
      ? Math.round(((thisWeekTotal - lastWeekTotal) / lastWeekTotal) * 100)
      : 0;

    // Consistency streak: count consecutive days with at least one dose, starting from today going back
    let streak = 0;
    const doseDays = new Set<string>();
    for (const dose of allDoses) {
      doseDays.add(formatDateSegment(new Date(dose.timestamp)));
    }

    const checkDate = new Date(today);
    while (true) {
      const dateStr = formatDateSegment(checkDate);
      if (doseDays.has(dateStr)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    return { weeklyChange, streak };
  }, [doses, allDoses, today]);
}

// ---------- Main Page ----------

export default function HistoryPage() {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const todayStr = formatDateSegment(today);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [showAddForm, setShowAddForm] = useState(false);

  const { dayData, isLoading } = useMonthDoseData(currentYear, currentMonth);
  const weeklyStats = useWeeklyStats();

  const taperStartDate = usePreferences((s) => s.taperStartDate);
  const taperStartGrams = usePreferences((s) => s.taperStartGrams);
  const weeklyReductionGrams = usePreferences((s) => s.weeklyReductionGrams);
  const hasMounted = useHasMounted();

  const taperPlan: TaperPlan | null = useMemo(
    () => taperStartDate !== null && taperStartGrams !== null
      ? { taperStartDate, taperStartGrams, weeklyReductionGrams }
      : null,
    [taperStartDate, taperStartGrams, weeklyReductionGrams]
  );

  const detailRef = useRef<HTMLDivElement>(null);

  // Compute monthly average of days with entries
  const monthlyAverage = useMemo(() => {
    if (dayData.size === 0) return 0;
    let total = 0;
    for (const d of dayData.values()) {
      total += d.totalGrams;
    }
    return total / dayData.size;
  }, [dayData]);

  // Build calendar grid
  const calendarDays = useMemo(() => {
    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    const startDow = firstDay.getDay(); // 0 = Sun
    const daysInMonth = lastDay.getDate();

    const cells: Array<{ day: number; dateStr: string } | null> = [];
    // Leading empty cells
    for (let i = 0; i < startDow; i++) cells.push(null);
    // Day cells
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ day: d, dateStr });
    }
    return cells;
  }, [currentYear, currentMonth]);

  function getDotColor(dateStr: string): string {
    const data = dayData.get(dateStr);
    if (!data) return 'bg-outline-variant';
    if (!taperPlan) return 'bg-primary';
    const target = computeDailyTarget(taperPlan, dateStr);
    if (target <= 0) return 'bg-primary';
    if (data.totalGrams <= target) return 'bg-primary';
    if (data.totalGrams <= target * 1.2) return 'bg-primary-container';
    return 'bg-primary-dim';
  }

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

  const handleSelectDay = useCallback((dateStr: string) => {
    setSelectedDate(dateStr);
    setShowAddForm(false);
    setTimeout(() => {
      detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  }, []);

  const handleRequestAddDose = useCallback(() => {
    setShowAddForm(true);
  }, []);

  return (
    <main className="min-h-screen bg-background">
      <TopAppBar
        rightActions={
          <button className="rounded-full p-2 transition-colors hover:bg-surface-container" aria-label="Search">
            <Search className="h-5 w-5 text-on-surface-variant" />
          </button>
        }
      />

      <div className="max-w-md mx-auto pt-4 pb-32 px-6">
        {/* Calendar section */}
        <div className="aura-gradient rounded-[2rem] p-6 mb-12">
          {/* Month header */}
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={goToPrevMonth}
              className="bg-surface-container-lowest rounded-xl p-3 shadow-sm hover:scale-95 transition-transform"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-5 h-5 text-on-surface" />
            </button>
            <div className="text-center">
              <h1 className="font-headline text-3xl font-bold text-on-background">
                {MONTH_NAMES[currentMonth]} {currentYear}
              </h1>
              {!isLoading && hasMounted && (
                <p className="font-body text-sm text-on-surface-variant mt-1">
                  Daily average: {monthlyAverage.toFixed(1)}g
                </p>
              )}
            </div>
            <button
              onClick={goToNextMonth}
              className="bg-surface-container-lowest rounded-xl p-3 shadow-sm hover:scale-95 transition-transform"
              aria-label="Next month"
            >
              <ChevronRight className="w-5 h-5 text-on-surface" />
            </button>
          </div>

          {/* Day-of-week headers */}
          <div className="grid grid-cols-7 mb-2">
            {DAY_HEADERS.map((d) => (
              <div key={d} className="text-center font-body text-[10px] font-bold uppercase tracking-widest text-on-surface-variant opacity-60">
                {d}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          {isLoading ? (
            <div className="h-48 flex items-center justify-center text-on-surface-variant text-sm">
              Loading...
            </div>
          ) : (
            <div className="grid grid-cols-7 gap-y-1">
              {calendarDays.map((cell, i) => {
                if (!cell) return <div key={`empty-${i}`} />;
                const isSelected = selectedDate === cell.dateStr;
                const isToday = todayStr === cell.dateStr;
                const dotColor = getDotColor(cell.dateStr);

                return (
                  <button
                    key={cell.dateStr}
                    onClick={() => handleSelectDay(cell.dateStr)}
                    className={`flex flex-col items-center justify-center py-2 rounded-xl transition-colors ${
                      isSelected ? 'bg-primary-container/40' : 'hover:bg-surface-container-lowest/50'
                    }`}
                  >
                    <span className={`text-sm font-body ${
                      isSelected ? 'text-primary font-bold' : isToday ? 'text-primary font-semibold' : 'text-on-background'
                    }`}>
                      {cell.day}
                    </span>
                    <div className={`w-1.5 h-1.5 rounded-full mt-1 ${dotColor}`} />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected day detail */}
        <div ref={detailRef}>
          {showAddForm && (
            <AddPastDoseForm
              selectedDate={selectedDate}
              onClose={() => setShowAddForm(false)}
            />
          )}
          <SelectedDayDetail
            dateStr={selectedDate}
            onRequestAddDose={handleRequestAddDose}
          />
        </div>

        {/* Weekly stats */}
        {hasMounted && weeklyStats && (
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-surface-container rounded-3xl p-6">
              <TrendingDown className="w-6 h-6 text-primary mb-3" />
              <p className="font-body text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-1">
                Weekly Progress
              </p>
              <p className="font-headline text-2xl font-bold text-on-background">
                {weeklyStats.weeklyChange > 0 ? '+' : ''}{weeklyStats.weeklyChange}% vs last week
              </p>
            </div>
            <div className="bg-surface-container-high rounded-3xl p-6">
              <BadgeCheck className="w-6 h-6 text-secondary mb-3" />
              <p className="font-body text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-1">
                Consistency
              </p>
              <p className="font-headline text-2xl font-bold text-on-background">
                {weeklyStats.streak} day streak
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Floating Action Button - mobile only */}
      <button
        onClick={handleRequestAddDose}
        className="fixed right-6 bottom-28 w-14 h-14 bg-primary text-on-primary rounded-full shadow-2xl flex items-center justify-center md:hidden hover:scale-105 active:scale-95 transition-transform z-50"
        aria-label="Add past dose"
      >
        <Plus className="w-6 h-6" />
      </button>
    </main>
  );
}
