# Phase 4: Progress and Insights - Research

**Researched:** 2026-03-10
**Domain:** Data visualization (Recharts), aggregation pipelines, rule-based insight generation, Next.js App Router
**Confidence:** HIGH

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| PROG-01 | User sees weekly bar chart of total daily consumption with downward trend visible | Recharts BarChart + ReferenceLine; aggregation hook pattern established in codebase |
| PROG-02 | User sees dose delay chart: average time of first dose trending later | Recharts BarChart with hour-of-day Y axis; first-dose-per-day extraction follows existing byDay grouping pattern |
| PROG-03 | User sees craving resistance rate (cravings logged vs doses taken ratio) | Simple ratio computation from existing DB tables; no chart library needed |
| PROG-04 | Progress framing uses "lightest week" / "best day" language, never shame | Pure copy/presentation decision; "no red colors" constraint documented |
| INSI-01 | User sees gentle insight cards based on their data patterns | Rule-based engine (pure functions), no API; mirrors milestoneEngine.ts pattern |
| INSI-02 | Insights include time-of-day patterns, dose delay improvements, weekly comparisons | All computable from existing `doses` + `cravings` IndexedDB tables |
| INSI-03 | Insights show graceful empty state when insufficient data (<7 days) | `dayCount < 7` guard; mirrors existing `isReady: dayCount >= 5` pattern from useBaselineStats |
</phase_requirements>

---

## Summary

Phase 4 adds a Progress tab with three charts and a set of insight cards. The data already exists in IndexedDB (doses with `gramsEquivalent` and `timestamp`, cravings with `timestamp`). The primary technical work is: (1) installing and wrapping Recharts for SSR-safe rendering, (2) building aggregation hooks that group raw dose records into daily/weekly buckets, and (3) writing a rule-based insight engine that produces insight objects from those aggregated buckets.

Recharts v3.8.0 (latest as of March 2026) declares React 19 as a compatible peer dependency — no workarounds needed for this project's React 19.2.3. The `'use client'` directive is sufficient for all chart components; `next/dynamic` with `ssr: false` is an older pattern and is not needed when using the App Router directive.

The established project pattern for hooks is to keep aggregation logic in pure async functions testable without `useLiveQuery`, then wrap in a lightweight hook. This same approach applies to all progress hooks. Recharts' `ResponsiveContainer` requires a fixed-height parent in tests; the project mocks this at the component level or avoids rendering charts in unit tests, testing aggregation logic directly.

**Primary recommendation:** Install Recharts v3, add a `/progress` route with three chart sections and an insight card section, implement four hooks (`useProgressData`, `useFirstDoseDelayData`, useCravingResistance`, `useInsights`) following the established direct-query-function pattern.

---

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| recharts | ^3.8.0 | Bar charts, ReferenceLine, ResponsiveContainer | React 19 peer dep confirmed; composable declarative API; zero D3 knowledge required |
| dexie / dexie-react-hooks | already installed ^4.3.0 | Data source for aggregations | Already in project — all dose/craving data lives here |
| react | already installed 19.2.3 | Component model | Project standard |
| tailwindcss | already installed ^4 | Card and layout styling | Project standard |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| (none additional) | — | — | No extra libraries needed beyond Recharts |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| recharts | Chart.js / react-chartjs-2 | Chart.js is imperative and less idiomatic for React; recharts is declarative JSX |
| recharts | Visx (Airbnb) | Visx requires more D3 knowledge; overkill for 3 bar charts |
| recharts | Hand-drawn SVG bars | 2-4x more code; custom hit-testing; not worth it |

**Installation:**
```bash
npm install recharts
```

Verify React peer dep resolved correctly:
```bash
npm ls react-is
```

Expected: a single `react-is@19.x` node (Recharts v3 peer dep is `^16.8.0 || ^17 || ^18 || ^19`).

---

## Architecture Patterns

### Recommended Project Structure

```
src/
├── app/
│   └── progress/
│       └── page.tsx          # Progress tab — 'use client'
├── components/
│   ├── ConsumptionChart.tsx  # PROG-01: bar chart, teal bars, ReferenceLine
│   ├── DoseDelayChart.tsx    # PROG-02: bar chart, hour-of-day Y axis
│   ├── ResistanceCard.tsx    # PROG-03: stat card (no chart needed)
│   └── InsightCard.tsx       # INSI-01/02/03: single insight card
├── hooks/
│   ├── useProgressData.ts    # aggregates daily grams for last N days
│   ├── useFirstDoseDelay.ts  # aggregates first-dose hour per day
│   ├── useCravingResistance.ts # ratio + framing
│   └── useInsights.ts        # rule-based insight array
└── lib/
    └── insightEngine.ts      # pure functions, easily unit-tested
```

### Pattern 1: Aggregation Hook via Direct Query Function

The established project pattern (from `useBaselineStats.test.ts`, `useTodayStats.test.ts`) is:
- Write a standalone `async function getXxx()` that talks to `db` directly
- Wrap it in a hook with `useLiveQuery`
- Test the standalone function directly (no `renderHook`, no async hook complexity)

```typescript
// Source: established pattern from src/hooks/useBaselineStats.ts
'use client';

import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';

export interface DailyGrams {
  date: string;       // 'YYYY-MM-DD'
  grams: number;
}

// Standalone function — testable without hooks
export async function getDailyGrams(daysBack: number): Promise<DailyGrams[]> {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - daysBack);
  const cutoffISO = cutoff.toISOString();

  const doses = await db.doses
    .where('timestamp')
    .aboveOrEqual(cutoffISO)
    .toArray();

  const byDay: Record<string, number> = {};
  for (const dose of doses) {
    const day = dose.timestamp.slice(0, 10);
    byDay[day] = (byDay[day] ?? 0) + dose.gramsEquivalent;
  }

  // Return sorted ascending (oldest first = left side of chart)
  return Object.entries(byDay)
    .map(([date, grams]) => ({ date, grams }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

// Hook wrapper
export function useProgressData(daysBack = 14): DailyGrams[] | undefined {
  const cutoffISO = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - daysBack);
    return d.toISOString();
  }, [daysBack]);

  return useLiveQuery(
    () => getDailyGrams(daysBack),
    [cutoffISO]
  );
}
```

### Pattern 2: Recharts BarChart with ReferenceLine (PROG-01)

```tsx
// Source: recharts.github.io/en-US/api/BarChart + ReferenceLine docs
'use client';

import {
  BarChart, Bar, XAxis, YAxis, ReferenceLine,
  ResponsiveContainer, Tooltip, Cell
} from 'recharts';

interface ConsumptionChartProps {
  data: Array<{ date: string; grams: number }>;
  targetGrams: number | null;
}

export function ConsumptionChart({ data, targetGrams }: ConsumptionChartProps) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <XAxis
          dataKey="date"
          tick={{ fontSize: 10, fill: '#78716c' }}
          tickFormatter={(v: string) => v.slice(5)}  // 'MM-DD'
        />
        <YAxis
          tick={{ fontSize: 10, fill: '#78716c' }}
          unit="g"
        />
        <Tooltip
          formatter={(val: number) => [`${val.toFixed(1)}g`, 'Total']}
          contentStyle={{ fontSize: 12 }}
        />
        <Bar dataKey="grams" fill="#0d9488" radius={[3, 3, 0, 0]} />
        {targetGrams !== null && (
          <ReferenceLine
            y={targetGrams}
            stroke="#0f766e"
            strokeDasharray="4 4"
            label={{ value: 'goal', position: 'right', fontSize: 10, fill: '#0f766e' }}
          />
        )}
      </BarChart>
    </ResponsiveContainer>
  );
}
```

**Critical:** `ResponsiveContainer` requires its parent to have an explicit height (either CSS `height` or the `height` prop). In a flex column layout, set `height={200}` on `ResponsiveContainer` directly.

### Pattern 3: First-Dose Hour Aggregation (PROG-02)

```typescript
// Aggregation logic for dose delay chart
export interface DayFirstDose {
  date: string;
  hour: number;  // local hour 0–23
}

export async function getFirstDoseByDay(daysBack: number): Promise<DayFirstDose[]> {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - daysBack);
  const doses = await db.doses
    .where('timestamp').aboveOrEqual(cutoff.toISOString()).toArray();

  const firstByDay: Record<string, string> = {};
  for (const dose of doses) {
    const day = dose.timestamp.slice(0, 10);
    if (!firstByDay[day] || dose.timestamp < firstByDay[day]) {
      firstByDay[day] = dose.timestamp;
    }
  }

  return Object.entries(firstByDay)
    .map(([date, ts]) => ({
      date,
      hour: new Date(ts).getHours(),  // local hours — matches user expectation
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}
```

Note: The existing `milestoneEngine.ts` uses `getUTCHours()` for the noon-milestone check, but for display on a chart the user expects local time, so use `getHours()` here.

### Pattern 4: Rule-Based Insight Engine (INSI-01/02)

Mirror `milestoneEngine.ts` — a module of pure functions that take aggregated data and return typed insight objects. No API calls, no ML.

```typescript
// src/lib/insightEngine.ts

export interface Insight {
  id: string;
  headline: string;      // Short positive statement
  detail: string;        // 1-sentence elaboration
  dataPoints?: string;   // Optional: "3g less than last week"
}

export function computeInsights(
  dailyGrams: DailyGrams[],
  firstDoses: DayFirstDose[],
  cravingsLogged: number,
  dosesLogged: number,
): Insight[] {
  const insights: Insight[] = [];

  // Minimum data guard — INSI-03
  if (dailyGrams.length < 7) return insights;

  // Week-over-week comparison
  const thisWeek = dailyGrams.slice(-7);
  const prevWeek = dailyGrams.slice(-14, -7);
  if (prevWeek.length >= 7) {
    const thisAvg = avg(thisWeek.map(d => d.grams));
    const prevAvg = avg(prevWeek.map(d => d.grams));
    if (thisAvg < prevAvg) {
      insights.push({
        id: 'week_reduction',
        headline: 'Lighter week',
        detail: `Your average this week is below last week.`,
        dataPoints: `${(prevAvg - thisAvg).toFixed(1)}g less per day`,
      });
    }
  }

  // Best (lightest) day
  const lightest = dailyGrams.reduce((min, d) => d.grams < min.grams ? d : min);
  insights.push({
    id: 'lightest_day',
    headline: 'Your lightest day',
    detail: `${lightest.date} was your best so far.`,
    dataPoints: `${lightest.grams.toFixed(1)}g`,
  });

  // First-dose delay trend
  if (firstDoses.length >= 7) {
    const recentAvgHour = avg(firstDoses.slice(-7).map(d => d.hour));
    const prevAvgHour = avg(firstDoses.slice(-14, -7).map(d => d.hour));
    if (recentAvgHour > prevAvgHour) {
      insights.push({
        id: 'delay_improvement',
        headline: 'Waiting longer',
        detail: `Your first dose this week is averaging later in the day.`,
        dataPoints: `+${(recentAvgHour - prevAvgHour).toFixed(1)}h later`,
      });
    }
  }

  return insights;
}

function avg(nums: number[]): number {
  return nums.length === 0 ? 0 : nums.reduce((s, n) => s + n, 0) / nums.length;
}
```

### Pattern 5: Craving Resistance Rate (PROG-03)

No chart needed — a stat card with a fraction and a positive framing sentence.

```typescript
// Resistance rate: what fraction of urges did the user NOT act on?
// cravings logged = urges resisted; dosesLogged = urges acted on
// Rate = cravings / (cravings + doses) — higher is better, frame positively

export interface ResistanceStats {
  cravingsLogged: number;
  dosesLogged: number;
  resistanceRate: number;   // 0–1
  framing: string;          // Always positive
}

export function computeResistanceStats(
  cravings: number,
  doses: number,
): ResistanceStats {
  const total = cravings + doses;
  const rate = total === 0 ? 0 : cravings / total;
  const pct = Math.round(rate * 100);

  let framing: string;
  if (total === 0) {
    framing = 'Start logging cravings to track your resistance.';
  } else if (pct >= 50) {
    framing = `You resisted ${pct}% of urges — that's real progress.`;
  } else {
    framing = `You logged ${cravings} craving${cravings !== 1 ? 's' : ''} — awareness is step one.`;
  }

  return { cravingsLogged: cravings, dosesLogged: doses, resistanceRate: rate, framing };
}
```

### Pattern 6: Navigation Tab for Progress

Add `/progress` route to `TabBar`. Follow existing `startsWith` pattern:

```tsx
// In TabBar.tsx — add third tab before Settings
<Link href="/progress" className={linkClass('/progress')}>
  <span className="text-base leading-none">↗</span>
  <span className="mt-0.5">Progress</span>
</Link>
```

### Anti-Patterns to Avoid

- **Testing with `renderHook` + `useLiveQuery`:** The project avoids this — test aggregation functions directly as established in `useBaselineStats.test.ts` and `useTodayStats.test.ts`.
- **Red/failure colors on charts:** PROG-04 explicitly bans failure language. Use teal for bars, stone/gray for axes. The `ReferenceLine` goal line should be teal-700 dashed, never red.
- **Calling `getHours()` vs `getUTCHours()`:** Charts display in local time (`getHours()`); the milestone engine uses UTC (`getUTCHours()`). Keep this distinction explicit.
- **Rendering `ResponsiveContainer` without explicit height:** It will collapse to 0 height. Always set `height={N}` on the container or ensure the parent div has an explicit CSS height.
- **Showing progress charts before onboarding complete:** The `OnboardingGate` already blocks the app; the Progress page should additionally gate on `dayCount >= 7` for insights.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Responsive SVG bar charts | Custom SVG with manual scales | `recharts` BarChart + ResponsiveContainer | Touch hit-testing, axis scaling, animation, accessible markup — dozens of edge cases |
| Tooltip positioning | Custom floating div | `recharts` Tooltip | Viewport boundary detection, z-index wars |

**Key insight:** The data aggregation is genuinely simple here (group by day, sum grams). The complexity is in _displaying_ data correctly. Don't underestimate chart library edge cases.

---

## Common Pitfalls

### Pitfall 1: ResponsiveContainer collapses in tests

**What goes wrong:** `ResponsiveContainer` measures its parent DOM node. In jsdom, `getBoundingClientRect()` returns `{width: 0, height: 0}`, so the chart renders with zero dimensions.

**Why it happens:** jsdom doesn't perform layout.

**How to avoid:** Don't render chart components in unit tests. Test aggregation hooks directly (as the project does for all other hooks). If a smoke render is needed, mock `recharts` or add a `data-testid` wrapper and assert on that.

**Warning signs:** Charts render but assertion on chart content fails; no visual output in test output.

### Pitfall 2: getHours() vs getUTCHours() inconsistency

**What goes wrong:** First-dose hour displayed on chart differs from milestone check, confusing the user.

**Why it happens:** `milestoneEngine.ts` uses `getUTCHours()` for the noon-milestone check. If a new chart hook uses `getHours()` (local), the numbers diverge for users in UTC± timezones.

**How to avoid:** For chart display (PROG-02), use `getHours()` (local time) — this matches user's lived experience. Document the choice with a comment. Accept that the milestone check uses UTC and is a separate concern.

**Warning signs:** First-dose hour shown on chart is 5–8 hours off from expected.

### Pitfall 3: Days with no doses create gaps in chart

**What goes wrong:** The aggregation only produces entries for days that have doses. Days with zero consumption produce no bar. This makes the chart look like the user had fewer days than they actually did.

**Why it happens:** `Object.entries(byDay)` only iterates over days that appear in dose records.

**How to avoid:** Fill in missing days with `grams: 0` when building the chart data array. Iterate over all N days in the requested range and set missing days to 0.

**Warning signs:** Chart shows 10 bars for a 14-day window even though the user logged every day.

### Pitfall 4: Week boundary definition

**What goes wrong:** "This week" vs "last week" comparison uses a calendar-week boundary (Mon–Sun) and the user's partial current week makes comparisons misleading.

**Why it happens:** ISO 8601 weeks start Monday; "last 7 days" vs "prior 7 days" is more reliable for a rolling window.

**How to avoid:** Use a rolling 7-day window (last 7 days vs the 7 days before that), not calendar weeks. This is simpler and always has comparable data.

### Pitfall 5: Insight engine called with stale or insufficient data

**What goes wrong:** `computeInsights` runs with `dailyGrams.length < 7` and emits partial/misleading insights.

**Why it happens:** `useLiveQuery` resolves asynchronously; the component may render before data is ready.

**How to avoid:** Return early (`return []`) when `dailyGrams.length < 7` (INSI-03). The hook returns `undefined` during load — gate the component on `data !== undefined`.

---

## Code Examples

Verified patterns from official sources and existing project code:

### Recharts minimal bar chart with ReferenceLine

```tsx
// Source: recharts.github.io/en-US/api/ReferenceLine
import { BarChart, Bar, XAxis, YAxis, ReferenceLine, ResponsiveContainer } from 'recharts';

<ResponsiveContainer width="100%" height={200}>
  <BarChart data={data}>
    <XAxis dataKey="date" />
    <YAxis unit="g" />
    <Bar dataKey="grams" fill="#0d9488" />
    <ReferenceLine y={8} stroke="#0f766e" strokeDasharray="4 4" />
  </BarChart>
</ResponsiveContainer>
```

### Dexie date-range query (established project pattern)

```typescript
// Source: src/hooks/useBaselineStats.ts
const doses = await db.doses
  .where('timestamp')
  .aboveOrEqual(cutoffISO)
  .toArray();
```

### Direct-query test pattern (established project pattern)

```typescript
// Source: src/hooks/useBaselineStats.test.ts
import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '@/lib/db';
import { getDailyGrams } from '@/hooks/useProgressData'; // standalone fn

beforeEach(async () => { await db.doses.clear(); });

it('groups doses by day', async () => {
  await db.doses.add({ amount: 3, unit: 'grams', gramsEquivalent: 3,
    timestamp: new Date().toISOString() });
  const result = await getDailyGrams(7);
  expect(result).toHaveLength(1);
  expect(result[0].grams).toBe(3);
});
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `next/dynamic` + `ssr: false` for all chart components | `'use client'` directive (App Router) | Next.js 13+ App Router | Simpler; no dynamic import needed for charts |
| Recharts 2.x (React 16-18 only) | Recharts 3.x (React 16-19 peer dep) | 2025 | Direct install, no peer dep override needed |

**Deprecated/outdated:**
- `next/dynamic(..., { ssr: false })` for Recharts: still works but unnecessary in App Router with `'use client'`
- `react-is` manual override for Recharts: resolved in v3.x peer deps

---

## Open Questions

1. **Progress tab placement in nav**
   - What we know: TabBar has Today, History, Settings
   - What's unclear: Whether to replace History with Progress or add a 4th tab (cramped on narrow screens)
   - Recommendation: Insert Progress between History and Settings; 4 tabs is fine on modern phones with the existing flex layout

2. **Whether to show `referenceLine` for daily goal vs. weekly reduction target**
   - What we know: `dailyAmountGoalGrams` and `weeklyReductionTargetGrams` are both stored in Zustand
   - What's unclear: Which to use as the chart's target line
   - Recommendation: Use `dailyAmountGoalGrams` (already in grams, directly comparable to daily bars); fall back to `weeklyReductionTargetGrams / 7` if no daily goal set

3. **Date-zero fill strategy for missing days**
   - What we know: Aggregation buckets only include days with doses
   - What's unclear: Whether 0-gram days should show as empty bars or be omitted
   - Recommendation: Show 0-gram bars so the chart reflects full date range; makes gaps visible as intentional rest days

---

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Vitest ^4.0.18 + jsdom |
| Config file | `vitest.config.ts` (root) |
| Quick run command | `npm test -- --reporter=dot` |
| Full suite command | `npm test` |

### Phase Requirements to Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| PROG-01 | `getDailyGrams(14)` groups doses by day and sums gramsEquivalent | unit | `npm test -- useProgressData` | Wave 0 |
| PROG-01 | Zero-fills missing days in the requested date range | unit | `npm test -- useProgressData` | Wave 0 |
| PROG-02 | `getFirstDoseByDay(14)` returns earliest timestamp hour per day | unit | `npm test -- useFirstDoseDelay` | Wave 0 |
| PROG-03 | `computeResistanceStats` returns correct rate and positive framing | unit | `npm test -- insightEngine` | Wave 0 |
| PROG-04 | No red Tailwind classes in ConsumptionChart / DoseDelayChart / InsightCard | lint/grep | `grep -r "text-red\|bg-red\|border-red" src/components/*Chart* src/components/InsightCard*` | manual |
| INSI-01 | `computeInsights` returns at least one insight given 14 days of data | unit | `npm test -- insightEngine` | Wave 0 |
| INSI-02 | `computeInsights` returns week-over-week and delay insights when data supports them | unit | `npm test -- insightEngine` | Wave 0 |
| INSI-03 | `computeInsights` returns `[]` when fewer than 7 days of data | unit | `npm test -- insightEngine` | Wave 0 |

### Sampling Rate

- **Per task commit:** `npm test -- --reporter=dot`
- **Per wave merge:** `npm test`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps

- [ ] `src/hooks/useProgressData.test.ts` — covers PROG-01
- [ ] `src/hooks/useFirstDoseDelay.test.ts` — covers PROG-02
- [ ] `src/lib/insightEngine.test.ts` — covers PROG-03, INSI-01, INSI-02, INSI-03

*(Vitest + jsdom + fake-indexeddb already installed — no new framework setup needed)*

---

## Sources

### Primary (HIGH confidence)

- Recharts GitHub releases page (fetched 2026-03-10) — confirmed v3.8.0 latest stable
- `npm info recharts peerDependencies` (run 2026-03-10) — confirmed `react: '^16.8.0 || ^17.0.0 || ^18.0.0 || ^19.0.0'`
- `src/hooks/useBaselineStats.ts`, `src/hooks/useTodayStats.ts` — established aggregation hook pattern
- `src/lib/milestoneEngine.ts` — confirmed rule-based engine pattern for insights
- `src/lib/db.ts` — Dexie schema, all tables available
- `src/lib/store.ts` — Zustand preferences, goal fields available
- `src/app/globals.css` — color palette: teal-600 `#0d9488` primary, stone grays neutral

### Secondary (MEDIUM confidence)

- recharts.github.io/en-US/api/BarChart — BarChart props (ReferenceLine child confirmed)
- recharts.github.io/en-US/api/ReferenceLine — `y`, `stroke`, `strokeDasharray`, `label` props confirmed
- WebSearch: Next.js App Router `'use client'` replaces `next/dynamic ssr:false` for chart components

### Tertiary (LOW confidence)

- WebSearch findings on Recharts ResponsiveContainer + jsdom test issue — well-known but not in official docs; verify during Wave 0

---

## Metadata

**Confidence breakdown:**

- Standard stack: HIGH — recharts peer deps verified from npm registry; React 19 compat confirmed
- Architecture: HIGH — follows established project patterns directly from source code
- Pitfalls: MEDIUM — jsdom/ResponsiveContainer issue is community-known but not in official docs
- Insight engine rules: HIGH — pure functions with no external deps

**Research date:** 2026-03-10
**Valid until:** 2026-04-10 (recharts releases frequently but v3 API is stable)
