'use client';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import type { DailyGrams } from '@/hooks/useProgressData';

interface ConsumptionChartProps {
  data: DailyGrams[];
  targetGrams: number | null;
}

function formatDate(dateStr: string): string {
  // dateStr is YYYY-MM-DD; return MM-DD
  return dateStr.slice(5);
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
      <p className="text-stone-900 font-medium">{payload[0].value.toFixed(1)}g</p>
      <p className="text-stone-400 text-xs">Total</p>
    </div>
  );
}

export function ConsumptionChart({ data, targetGrams }: ConsumptionChartProps) {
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
          unit="g"
          tick={{ fill: '#78716c', fontSize: 10 }}
          axisLine={false}
          tickLine={false}
          width={40}
        />
        <Tooltip content={<CustomTooltip />} />
        <Bar
          dataKey="grams"
          fill="#0d9488"
          radius={[3, 3, 0, 0]}
        />
        {targetGrams !== null && (
          <ReferenceLine
            y={targetGrams}
            stroke="#0f766e"
            strokeDasharray="4 4"
            label={{ value: 'goal', fill: '#0f766e', fontSize: 10, position: 'right' }}
          />
        )}
      </BarChart>
    </ResponsiveContainer>
  );
}
