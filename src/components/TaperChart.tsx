'use client';

import { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { usePreferences } from '@/lib/store';
import { buildTaperProjection } from '@/lib/taperCalc';
import type { TaperPlan } from '@/lib/taperCalc';
import { getDailyGrams } from '@/hooks/useProgressData';
import type { DailyGrams } from '@/hooks/useProgressData';

interface TaperChartDataPoint {
  date: string;
  actual: number | null;      // actual grams, null for future days
  planPast: number | null;    // plan target for past days (teal-600), null for future
  planFuture: number | null;  // plan target for today+future (stone-400), null for past
}

interface TooltipPayload {
  dataKey: string;
  value: number | null;
  color: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayload[];
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  const actualEntry = payload.find((p) => p.dataKey === 'actual');
  const planPastEntry = payload.find((p) => p.dataKey === 'planPast');
  const planFutureEntry = payload.find((p) => p.dataKey === 'planFuture');
  const planTarget = planPastEntry?.value ?? planFutureEntry?.value ?? null;

  return (
    <div className="bg-white border border-stone-200 rounded-lg px-3 py-2 text-sm shadow-sm">
      <p className="text-stone-500 mb-1">{label}</p>
      {actualEntry?.value != null && (
        <p className="text-teal-600 font-medium">{actualEntry.value.toFixed(1)}g actual</p>
      )}
      {planTarget != null && (
        <p className="text-stone-500">{planTarget.toFixed(1)}g target</p>
      )}
    </div>
  );
}

export function TaperChart() {
  const { taperStartDate, taperStartGrams, weeklyReductionGrams } = usePreferences();
  const [actualData, setActualData] = useState<DailyGrams[] | null>(null);

  // Compute days back from taperStartDate to today
  const daysBack = (() => {
    if (!taperStartDate) return 14;
    const start = new Date(taperStartDate.replace(/-/g, '/'));
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diff = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(diff + 1, 1); // at least 1 day
  })();

  useEffect(() => {
    if (!taperStartDate || taperStartGrams === null) return;
    getDailyGrams(daysBack).then(setActualData);
  }, [taperStartDate, taperStartGrams, daysBack]);

  // If no plan configured, render nothing (parent handles messaging)
  if (!taperStartDate || taperStartGrams === null) return null;

  // Also return null until actual data is loaded
  if (actualData === null) return null;

  const plan: TaperPlan = {
    taperStartDate,
    taperStartGrams,
    weeklyReductionGrams,
  };

  const projection = buildTaperProjection(plan);

  // Today's date as YYYY-MM-DD
  const todayDate = new Date();
  const todayDateStr = [
    todayDate.getFullYear(),
    String(todayDate.getMonth() + 1).padStart(2, '0'),
    String(todayDate.getDate()).padStart(2, '0'),
  ].join('-');

  // Build a map of actual data by date for O(1) lookup
  const actualByDate: Record<string, number> = {};
  for (const d of actualData) {
    actualByDate[d.date] = d.grams;
  }

  // Build unified chart data array
  const chartData: TaperChartDataPoint[] = projection.map(({ date, target }) => {
    const isPast = date < todayDateStr;
    const isToday = date === todayDateStr;

    if (isPast) {
      return {
        date,
        actual: actualByDate[date] ?? 0,
        planPast: target,
        planFuture: null,
      };
    } else if (isToday) {
      // Today: include in both planPast and planFuture so the lines connect
      return {
        date,
        actual: actualByDate[date] ?? 0,
        planPast: target,
        planFuture: target,
      };
    } else {
      return {
        date,
        actual: null,
        planPast: null,
        planFuture: target,
      };
    }
  });

  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={chartData} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
        <XAxis
          dataKey="date"
          tickFormatter={(d: string) => d.slice(5)}
          tick={{ fill: '#78716c', fontSize: 10 }}
          axisLine={false}
          tickLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          unit="g"
          tick={{ fill: '#78716c', fontSize: 10 }}
          axisLine={false}
          tickLine={false}
          width={40}
        />
        <Tooltip content={<CustomTooltip />} />
        {/* Actual consumption — teal dots+line, past only */}
        <Line
          dataKey="actual"
          stroke="#0d9488"
          strokeWidth={2}
          dot={{ r: 3, fill: '#0d9488' }}
          connectNulls={false}
          name="actual"
        />
        {/* Plan target past — solid teal-600 */}
        <Line
          dataKey="planPast"
          stroke="#0f766e"
          strokeWidth={1.5}
          dot={false}
          connectNulls={false}
          name="planPast"
        />
        {/* Future projection — stone-400 dashed */}
        <Line
          dataKey="planFuture"
          stroke="#a8a29e"
          strokeWidth={1.5}
          strokeDasharray="4 4"
          dot={false}
          connectNulls={false}
          name="planFuture"
        />
        {/* Today marker */}
        <ReferenceLine
          x={todayDateStr}
          stroke="#d6d3d1"
          strokeDasharray="3 3"
          label={{ value: 'today', fill: '#a8a29e', fontSize: 10, position: 'top' }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
