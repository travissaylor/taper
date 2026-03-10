'use client';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import type { DayFirstDose } from '@/hooks/useFirstDoseDelay';

interface DoseDelayChartProps {
  data: DayFirstDose[];
}

function formatDate(dateStr: string): string {
  return dateStr.slice(5);
}

function formatHour(hour: number): string {
  if (hour === 0) return '12am';
  if (hour < 12) return `${hour}am`;
  if (hour === 12) return '12pm';
  return `${hour - 12}pm`;
}

interface TooltipPayload {
  value: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayload[];
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="bg-white border border-stone-200 rounded-lg px-3 py-2 shadow-sm text-sm">
      <p className="text-stone-500">{label}</p>
      <p className="text-stone-900 font-medium">{formatHour(payload[0].value)}</p>
    </div>
  );
}

export function DoseDelayChart({ data }: DoseDelayChartProps) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
        <XAxis
          dataKey="date"
          tickFormatter={formatDate}
          tick={{ fill: '#78716c', fontSize: 10 }}
          axisLine={false}
          tickLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          domain={[0, 24]}
          unit="h"
          tick={{ fill: '#78716c', fontSize: 10 }}
          axisLine={false}
          tickLine={false}
          width={40}
        />
        <Tooltip content={<CustomTooltip />} />
        <Bar
          dataKey="hour"
          fill="#0d9488"
          radius={[3, 3, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
