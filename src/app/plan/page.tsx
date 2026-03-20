'use client';

import { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  TrendingDown,
  Gauge,
  Clock as HistoryIcon,
  CalendarCheck,
  Layers,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  Cell,
  ResponsiveContainer,
} from 'recharts';
import { db } from '@/lib/db';
import { usePreferences } from '@/lib/store';
import { useHasMounted } from '@/hooks/useHasMounted';
import { TaperSetupScreen } from '@/components/TaperSetupScreen';
import {
  computeDailyTarget,
  computeDaysRemaining,
} from '@/lib/taperCalc';
import type { TaperPlan } from '@/lib/taperCalc';

const QUOTES = [
  'The journey of a thousand miles begins with a single step.',
  'Progress, not perfection, is what we should be asking of ourselves.',
  'Every day is a new beginning. Take a deep breath and start again.',
  'Small steps in the right direction can turn out to be the biggest step of your life.',
  'Healing is not linear, but every effort counts.',
  'Be patient with yourself. Nothing in nature blooms all year.',
  'You are allowed to be both a masterpiece and a work in progress.',
  'What lies behind us and what lies before us are tiny matters compared to what lies within us.',
];

function getTodayDate(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getLast7Days(): string[] {
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    );
  }
  return days;
}

function getDayLabel(dateStr: string): string {
  const d = new Date(dateStr.replace(/-/g, '/'));
  return d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase().slice(0, 3);
}

function formatCompletionDate(plan: TaperPlan): string {
  const weeksToZero = Math.ceil(plan.taperStartGrams / plan.weeklyReductionGrams);
  const startDate = new Date(plan.taperStartDate.replace(/-/g, '/'));
  const completionDate = new Date(startDate);
  completionDate.setDate(completionDate.getDate() + weeksToZero * 7);
  return completionDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getPaceLabel(weeklyReduction: number): string {
  if (weeklyReduction < 0.5) return 'Gentle pace — Sustainable';
  if (weeklyReduction <= 1.5) return 'Moderate pace — Sustainable';
  return 'Aggressive pace — Challenging';
}

export default function PlanPage() {
  const [showSetup, setShowSetup] = useState(false);
  const hasMounted = useHasMounted();

  const taperStartDate = usePreferences((s) => s.taperStartDate);
  const taperStartGrams = usePreferences((s) => s.taperStartGrams);
  const weeklyReductionGrams = usePreferences((s) => s.weeklyReductionGrams);

  const todayDate = getTodayDate();
  const last7Days = useMemo(() => getLast7Days(), []);

  const taperPlan: TaperPlan | null = useMemo(
    () =>
      taperStartDate !== null && taperStartGrams !== null
        ? { taperStartDate, taperStartGrams, weeklyReductionGrams }
        : null,
    [taperStartDate, taperStartGrams, weeklyReductionGrams]
  );

  // Query doses for last 7 days
  const sevenDaysAgoStart = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    d.setHours(0, 0, 0, 0);
    return d.toISOString();
  }, []);

  const recentDoses = useLiveQuery(
    () => db.doses.where('timestamp').aboveOrEqual(sevenDaysAgoStart).toArray(),
    [sevenDaysAgoStart]
  );

  // Compute 7-day chart data and stats
  const { chartData, sevenDayAvg, daysWithData, avgDosesPerDay } = useMemo(() => {
    if (!recentDoses) {
      return { chartData: [], sevenDayAvg: 0, daysWithData: 0, avgDosesPerDay: 0 };
    }

    // Group doses by date
    const dosesByDate: Record<string, { totalGrams: number; count: number }> = {};
    for (const dose of recentDoses) {
      const doseDate = dose.timestamp.slice(0, 10);
      if (!dosesByDate[doseDate]) dosesByDate[doseDate] = { totalGrams: 0, count: 0 };
      dosesByDate[doseDate].totalGrams += dose.gramsEquivalent;
      dosesByDate[doseDate].count += 1;
    }

    const data = last7Days.map((date) => ({
      date,
      label: getDayLabel(date),
      total: Math.round((dosesByDate[date]?.totalGrams ?? 0) * 10) / 10,
      isToday: date === todayDate,
    }));

    let withData = 0;
    let totalDoses = 0;
    let sum = 0;
    for (const day of data) {
      if (day.total > 0) {
        withData++;
        sum += day.total;
      }
      totalDoses += dosesByDate[day.date]?.count ?? 0;
    }

    return {
      chartData: data,
      sevenDayAvg: withData > 0 ? sum / withData : 0,
      daysWithData: withData,
      avgDosesPerDay: withData > 0 ? Math.round(totalDoses / withData) : 0,
    };
  }, [recentDoses, last7Days, todayDate]);

  const dailyTarget = taperPlan ? computeDailyTarget(taperPlan, todayDate) : null;
  const daysRemaining = taperPlan ? computeDaysRemaining(taperPlan, todayDate) : null;

  // Status badge logic
  const statusBadge = useMemo(() => {
    if (!taperPlan || dailyTarget === null || daysWithData < 3) {
      return { label: 'NO DATA', bg: 'bg-surface-container', text: 'text-on-surface-variant' };
    }
    if (sevenDayAvg <= dailyTarget * 1.1) {
      return { label: 'ON TRACK', bg: 'bg-primary-container', text: 'text-on-primary-container' };
    }
    if (sevenDayAvg <= dailyTarget * 1.3) {
      return { label: 'NEEDS ATTENTION', bg: 'bg-secondary-container', text: 'text-on-secondary-container' };
    }
    return { label: 'OFF TRACK', bg: 'bg-error-container', text: 'text-on-error-container' };
  }, [taperPlan, dailyTarget, sevenDayAvg, daysWithData]);

  // Reduction delta text
  const reductionDelta = taperPlan
    ? (() => {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
        const yesterdayTarget = computeDailyTarget(taperPlan, yStr);
        const diff = Math.round((yesterdayTarget - (dailyTarget ?? 0)) * 10) / 10;
        return diff > 0 ? `-${diff}g reduction from yesterday` : 'Same target as yesterday';
      })()
    : '';

  // Motivational quote
  const quote = QUOTES[new Date().getDate() % QUOTES.length];

  if (showSetup) {
    return <TaperSetupScreen />;
  }

  if (!hasMounted) {
    return <main className="aura-gradient min-h-screen" />;
  }

  // No-plan state
  if (taperPlan === null) {
    return (
      <main className="aura-gradient min-h-screen">
        <div className="max-w-md mx-auto pt-24 pb-32 px-6 flex flex-col items-center justify-center min-h-screen">
          <div className="animate-fade-up text-center">
            <p className="font-body text-[10px] uppercase tracking-widest text-on-surface-variant mb-4">
              Your Taper Plan
            </p>
            <h1 className="font-headline text-5xl font-bold tracking-[-0.02em] text-on-background mb-6">
              Begin Your<br />Journey.
            </h1>
            <p className="font-body text-lg text-on-surface-variant max-w-sm mx-auto mb-10">
              Create a personalized taper plan to start your path toward freedom.
            </p>
            <button
              onClick={() => setShowSetup(true)}
              className="bg-primary text-on-primary rounded-2xl py-5 px-10 font-bold text-lg shadow-[0_12px_24px_rgba(53,104,86,0.15)] hover:bg-primary-dim active:scale-[0.98] transition-all"
            >
              Create Your Taper Plan
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="aura-gradient min-h-screen relative overflow-hidden">
      {/* Decorative blur orbs */}
      <div className="fixed top-[-10%] right-[-10%] w-[50vw] h-[50vw] bg-primary-container/20 rounded-full blur-[100px] pointer-events-none" />
      <div className="fixed bottom-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-secondary-container/20 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative max-w-md mx-auto pt-24 pb-32 px-6 flex flex-col gap-6">
        {/* Hero section */}
        <div className="animate-fade-up">
          <h1 className="font-headline text-[3.5rem] leading-tight font-bold tracking-[-0.02em] text-on-background">
            {daysRemaining === 0 ? (
              'Journey Complete.'
            ) : (
              <>
                The Final{' '}
                <span className="text-primary">{daysRemaining}</span>{' '}
                Days.
              </>
            )}
          </h1>
          <p className="font-body text-lg text-on-surface-variant max-w-md mt-4">
            Your body is adapting beautifully to the current {dailyTarget}g daily target.
          </p>
        </div>

        {/* Progress Timeline card */}
        <div className="bg-surface-container-lowest rounded-xl p-8 shadow-ambient animate-fade-up stagger-1">
          <div className="flex items-start justify-between mb-1">
            <div>
              <p className="font-body text-xs uppercase tracking-widest text-on-surface-variant">
                Target Achievement
              </p>
              <h2 className="font-headline text-2xl font-bold text-on-background mt-1">
                Progress Timeline
              </h2>
            </div>
            <span
              className={`${statusBadge.bg} ${statusBadge.text} rounded-full px-4 py-1 text-xs font-semibold`}
            >
              {statusBadge.label}
            </span>
          </div>

          {/* Bar chart */}
          <div className="mt-6 mb-2" style={{ height: 120 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barCategoryGap="20%">
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fontSize: 10,
                    fill: 'var(--color-on-surface-variant)',
                    fontFamily: 'var(--font-body)',
                    letterSpacing: '0.05em',
                  }}
                />
                <Bar
                  dataKey="total"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={32}
                >
                  {chartData.map((entry, idx) => (
                    <Cell
                      key={entry.date}
                      fill={
                        entry.isToday
                          ? 'var(--color-primary)'
                          : 'var(--color-surface-container)'
                      }
                      opacity={entry.isToday ? 1 : 0.4 + (idx / chartData.length) * 0.4}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Current Daily Target card */}
        <div className="bg-primary text-on-primary rounded-xl p-6 shadow-ambient animate-fade-up stagger-2">
          <p className="font-body text-xs uppercase tracking-widest text-on-primary/70 mb-2">
            Current Daily Target
          </p>
          <p className="font-headline text-5xl font-extrabold">
            {dailyTarget}g
          </p>
          <div className="flex items-center gap-2 mt-3 text-on-primary/80 text-sm">
            <TrendingDown className="w-4 h-4" />
            <span>{reductionDelta}</span>
          </div>
        </div>

        {/* Reduction Rate card */}
        <div className="bg-surface-container-low rounded-xl p-6 animate-fade-up stagger-3">
          <div className="flex items-center gap-3 mb-3">
            <Gauge className="w-5 h-5 text-primary" />
            <span className="font-body text-xs uppercase tracking-widest text-on-surface-variant">
              Reduction Rate
            </span>
          </div>
          <p className="font-headline text-2xl font-bold text-on-background mb-3">
            {weeklyReductionGrams}g / week
          </p>
          <div className="h-1.5 rounded-full bg-surface-container-highest overflow-hidden mb-2">
            <div
              className="h-full rounded-full bg-secondary transition-all duration-500"
              style={{
                width: `${Math.min(100, (weeklyReductionGrams / 3) * 100)}%`,
              }}
            />
          </div>
          <p className="text-[11px] text-on-surface-variant">
            {getPaceLabel(weeklyReductionGrams)}
          </p>
        </div>

        {/* Taper Strategy section */}
        <div className="animate-fade-up stagger-4">
          <div className="flex items-center gap-4 mb-6">
            <h2 className="font-headline text-2xl font-bold text-on-background">
              Taper Strategy
            </h2>
            <div className="h-px bg-outline-variant/20 flex-grow" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {/* Start Point */}
            <div className="bg-surface-container rounded-xl p-5 hover:bg-surface-container-high transition-colors">
              <HistoryIcon className="w-5 h-5 text-primary mb-3" />
              <p className="font-body text-xs uppercase tracking-widest text-on-surface-variant mb-1">
                Start Point
              </p>
              <p className="font-headline text-lg font-bold text-on-background">
                {taperStartGrams}g Daily
              </p>
            </div>

            {/* Est. Completion */}
            <div className="bg-surface-container rounded-xl p-5 hover:bg-surface-container-high transition-colors">
              <CalendarCheck className="w-5 h-5 text-primary mb-3" />
              <p className="font-body text-xs uppercase tracking-widest text-on-surface-variant mb-1">
                Est. Completion
              </p>
              <p className="font-headline text-lg font-bold text-on-background">
                {formatCompletionDate(taperPlan)}
              </p>
            </div>

            {/* Active Blocks */}
            <div className="bg-surface-container rounded-xl p-5 hover:bg-surface-container-high transition-colors">
              <Layers className="w-5 h-5 text-primary mb-3" />
              <p className="font-body text-xs uppercase tracking-widest text-on-surface-variant mb-1">
                Active Blocks
              </p>
              <p className="font-headline text-lg font-bold text-on-background">
                {avgDosesPerDay} Doses/Day
              </p>
            </div>
          </div>
        </div>

        {/* Motivational quote */}
        <div className="mt-20 mb-10 text-center animate-fade-up stagger-5">
          <p className="font-headline text-2xl italic text-on-surface-variant/60 max-w-xl mx-auto">
            &ldquo;{quote}&rdquo;
          </p>
        </div>
      </div>
    </main>
  );
}
