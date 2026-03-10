import type { DailyGrams } from '@/hooks/useProgressData';
import type { DayFirstDose } from '@/hooks/useFirstDoseDelay';

export interface Insight {
  id: string;
  headline: string;
  detail: string;
  dataPoints?: string;
}

export interface ResistanceStats {
  cravingsLogged: number;
  dosesLogged: number;
  resistanceRate: number;
  framing: string;
}

function avg(nums: number[]): number {
  if (nums.length === 0) return 0;
  return nums.reduce((sum, n) => sum + n, 0) / nums.length;
}

export function computeResistanceStats(cravings: number, doses: number): ResistanceStats {
  const total = cravings + doses;
  const rate = total === 0 ? 0 : cravings / total;

  let framing: string;
  if (total === 0) {
    framing = 'Start logging cravings to see your resistance rate';
  } else if (rate >= 0.5) {
    framing = `You resisted ${Math.round(rate * 100)}% of cravings — keep it up`;
  } else {
    framing = `You logged ${cravings} craving${cravings === 1 ? '' : 's'} — every log helps you understand your patterns`;
  }

  return {
    cravingsLogged: cravings,
    dosesLogged: doses,
    resistanceRate: rate,
    framing,
  };
}

export function computeInsights(
  dailyGrams: DailyGrams[],
  firstDoses: DayFirstDose[],
  cravingsLogged: number,
  dosesLogged: number,
): Insight[] {
  // Require at least 7 days of data
  if (dailyGrams.length < 7) {
    return [];
  }

  const insights: Insight[] = [];

  // Week-over-week comparison (requires at least 14 days)
  if (dailyGrams.length >= 14) {
    const sorted = [...dailyGrams].sort((a, b) => (a.date < b.date ? -1 : 1));
    const prevWeek = sorted.slice(sorted.length - 14, sorted.length - 7);
    const thisWeek = sorted.slice(sorted.length - 7);

    const prevAvg = avg(prevWeek.map(d => d.grams));
    const thisAvg = avg(thisWeek.map(d => d.grams));

    if (thisAvg < prevAvg) {
      const reduction = Math.round((prevAvg - thisAvg) * 10) / 10;
      insights.push({
        id: 'week_reduction',
        headline: 'Lighter week',
        detail: `Your average dropped ${reduction}g compared to the previous week. Gradual progress adds up.`,
        dataPoints: `${thisAvg.toFixed(1)}g avg this week vs ${prevAvg.toFixed(1)}g last week`,
      });
    }

    // Lightest day
    const lightestDay = sorted.reduce((min, d) => (d.grams < min.grams ? d : min), sorted[0]);
    insights.push({
      id: 'lightest_day',
      headline: 'Your lightest day',
      detail: `${lightestDay.date} was your lightest day at ${lightestDay.grams}g. Days like this show what's possible.`,
      dataPoints: `${lightestDay.grams}g on ${lightestDay.date}`,
    });

    // First-dose delay improvement (requires 14 days of dose data)
    if (firstDoses.length >= 14) {
      const sortedDoses = [...firstDoses].sort((a, b) => (a.date < b.date ? -1 : 1));
      const prevDoseWeek = sortedDoses.slice(sortedDoses.length - 14, sortedDoses.length - 7);
      const thisDoseWeek = sortedDoses.slice(sortedDoses.length - 7);

      const prevHourAvg = avg(prevDoseWeek.map(d => d.hour));
      const thisHourAvg = avg(thisDoseWeek.map(d => d.hour));

      if (thisHourAvg > prevHourAvg) {
        const extraMinutes = Math.round((thisHourAvg - prevHourAvg) * 60);
        insights.push({
          id: 'delay_improvement',
          headline: 'Waiting longer',
          detail: `Your first dose this week came about ${extraMinutes} minutes later on average. Spacing out doses is a great strategy.`,
          dataPoints: `Avg first dose: ${thisHourAvg.toFixed(1)}h this week vs ${prevHourAvg.toFixed(1)}h last week`,
        });
      }
    }
  } else {
    // 7–13 days: lighter insights
    const sorted = [...dailyGrams].sort((a, b) => (a.date < b.date ? -1 : 1));
    const lightestDay = sorted.reduce((min, d) => (d.grams < min.grams ? d : min), sorted[0]);
    insights.push({
      id: 'lightest_day',
      headline: 'Your lightest day',
      detail: `${lightestDay.date} was your lightest day at ${lightestDay.grams}g. Days like this show what's possible.`,
      dataPoints: `${lightestDay.grams}g on ${lightestDay.date}`,
    });
  }

  return insights;
}
