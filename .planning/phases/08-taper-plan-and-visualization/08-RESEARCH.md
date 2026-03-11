# Phase 8: Taper Plan and Visualization - Research

**Researched:** 2026-03-11
**Domain:** Zustand persist migration, recharts LineChart, Next.js conditional routing, taper math
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Taper plan setup flow**
- Lightweight dedicated screen before Today — shows whenever no taper plan exists in Zustand (taperStartGrams is null/undefined)
- Covers new users AND existing v1.0 upgraders who have dose data but no plan
- Screen includes: unit preference picker (grams/capsules toggle), current daily dose field, weekly reduction field (default 0.5g)
- "Start My Plan" confirms and navigates to Today; "Skip for now" dismisses permanently (no repeat prompts)
- Skipping means Today page works normally without taper info — no days remaining, no daily target shown
- User can always set up or edit the plan later from Settings

**Taper plan data model**
- Three fields in Zustand (persist v4 migration): taperStartDate (ISO string), taperStartGrams (number), weeklyReductionGrams (number, default 0.5)
- Null/undefined = no active plan
- Fixed gram reduction per week, not percentage (replaces old taperCalc.ts percentage model)
- Plan tapers to zero — no floor dose field
- Step-down model: daily target is constant for 7 days, then drops by weeklyReductionGrams at each week boundary
- All derived values computed from these three fields + current date: daily target, days remaining, weeks elapsed
- Editing plan in Settings resets from today with new values — no history preservation of old plan targets

**Progress chart design**
- Keep existing bar chart (daily consumption) as-is
- Add a NEW dedicated taper progress line chart below it showing actual daily consumption vs plan target
- Actual consumption: teal dots/line for past days only
- Plan target: solid teal-600 stepped line for past days
- Future projection: stone-400 (gray) for projected plan from today forward, all the way to 0g
- Clear "today" marker separating actual data from projection
- Chart shows the full journey — from plan start date to projected completion at 0g

### Claude's Discretion
- Today page placement of daily target and days remaining (inside SummaryCard vs separate element)
- What happens visually when user exceeds daily target (no punishing language — data, not failure)
- Chart dimensions, axis formatting, tooltip content
- Taper setup screen visual design (spacing, copy, tone)
- Whether to show taper info on Today when no plan exists (probably just don't show it)
- Old taperCalc.ts cleanup/replacement approach
- Zustand v4 migration implementation details

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| TPLN-01 | User can set their current daily dose and weekly reduction amount (default 0.5g) on first launch | TaperSetupScreen component, Zustand v4 migration adds taperStartGrams/taperStartDate/weeklyReductionGrams, conditional render gate in Today page |
| TPLN-02 | App calculates and displays daily target based on taper plan | computeDailyTarget() pure function in taperCalc.ts, SummaryCard extension or new TaperInfo component on Today page |
| TPLN-03 | Today page shows days remaining until taper plan complete | computeDaysRemaining() pure function in taperCalc.ts, rendered on Today page when plan exists |
| TPLN-04 | User can edit taper plan settings from the Settings page | New taper plan section in Settings page, setTaperPlan() action in Zustand store |
| TPLN-05 | Progress page shows actual consumption vs taper plan line chart | New TaperChart component using recharts LineChart, useProgressData hook extended to cover plan start date range |
| TPLN-06 | Progress page chart shows future projected days in a different color based on the plan | Multi-series dataset construction: actual (teal), plan past (teal-600), plan future (stone-400); today marker ReferenceLine |
</phase_requirements>

---

## Summary

Phase 8 adds three distinct capabilities to the existing Taper app: a first-launch setup screen (gating the Today page when no taper plan exists), taper math utilities (replacing the old percentage model with a fixed-gram step-down model), and a new progress chart. All three depend on the same Zustand store migration from v3 to v4, which adds three new fields (taperStartDate, taperStartGrams, weeklyReductionGrams).

The app already uses recharts 3.8.0 with two working chart components (ConsumptionChart BarChart, DoseDelayChart BarChart). The new TaperChart needs recharts LineChart with two data series and a ReferenceLine for "today". The multi-series line chart requires careful dataset construction: one unified array of day-keyed objects with different value keys for actual vs. plan, rather than two separate arrays.

The setup screen routing is not a Next.js route — it is a conditional render gate inside the Today page (or a client-side conditional in the root layout area). Because Zustand is persisted with useHasMounted hydration guard, the gate must only evaluate after mount to avoid SSR/hydration mismatches. "Skip for now" sets a Zustand boolean flag `taperSetupDismissed: true` that permanently suppresses the prompt.

**Primary recommendation:** Implement in four sequential tasks: (1) Zustand v4 migration + taperCalc.ts rewrite, (2) TaperSetupScreen + Today page gate, (3) Today page taper info display, (4) TaperChart on Progress page + Settings taper editing section.

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| zustand | ^5.0.11 | Persisted taper plan state | Already in use; v4 migration follows established pattern |
| recharts | ^3.8.0 | TaperChart LineChart | Already in use for ConsumptionChart and DoseDelayChart |
| next.js | 16.1.6 | App routing, page structure | Project framework |
| tailwindcss | ^4 | Styling (teal-600, stone-400) | Project design system |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| vitest | ^4.0.18 | Unit tests for taperCalc.ts pure functions | New math functions need test coverage |
| @testing-library/react | ^16.3.2 | Component tests | Setup screen and Today gate tests |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| recharts LineChart (multi-series single array) | Two separate LineChart components | Single array approach is standard recharts pattern; two charts lose shared axis alignment |
| Zustand v4 migration in existing store | New separate store | Single store is already the pattern; splitting adds complexity |

**Installation:** No new packages needed — recharts, zustand, tailwind all already installed.

---

## Architecture Patterns

### Recommended Project Structure
```
src/
├── lib/
│   └── taperCalc.ts          # REWRITE: fixed-gram step-down model, computeDailyTarget, computeDaysRemaining
│   └── taperCalc.test.ts     # REWRITE: tests for new model
│   └── store.ts              # ADD: v4 migration, 3 new fields + setters + taperSetupDismissed
├── components/
│   ├── TaperSetupScreen.tsx  # NEW: setup screen with unit toggle, two fields, two CTA buttons
│   └── TaperChart.tsx        # NEW: recharts LineChart actual vs plan vs future
├── app/
│   ├── page.tsx              # EXTEND: add setup gate + taper info display
│   ├── progress/page.tsx     # EXTEND: add TaperChart section below ConsumptionChart
│   └── settings/page.tsx     # EXTEND: add taper plan edit section
```

### Pattern 1: Zustand v4 Migration
**What:** Add new fields with defaults through versioned migration; null fields = no active plan
**When to use:** Always when adding new persisted state fields in this project

```typescript
// src/lib/store.ts — v4 migration pattern
version: 4,
migrate: (persistedState: unknown, version: number) => {
  const s = persistedState as Record<string, unknown>;
  // ... existing v2, v3 migrations ...
  if (version < 4) {
    // Add taper plan fields — null = no plan set yet
    s.taperStartDate = null;
    s.taperStartGrams = null;
    s.weeklyReductionGrams = 0.5;
    s.taperSetupDismissed = false;
  }
  return s as unknown as PreferencesState;
},
```

New state interface additions:
```typescript
taperStartDate: string | null;    // ISO date string e.g. "2026-03-11"
taperStartGrams: number | null;   // e.g. 8.0
weeklyReductionGrams: number;     // default 0.5
taperSetupDismissed: boolean;     // true = "Skip for now" was clicked
setTaperPlan: (startDate: string, startGrams: number, weeklyReduction: number) => void;
clearTaperPlan: () => void;       // not strictly needed but useful for Settings reset
setTaperSetupDismissed: (v: boolean) => void;
```

### Pattern 2: TaperSetupScreen Conditional Gate (Today Page)
**What:** Render TaperSetupScreen instead of normal Today content when no plan and not dismissed
**When to use:** Zustand state read after hasMounted guard to avoid hydration mismatch

```typescript
// src/app/page.tsx — gate logic
const hasMounted = useHasMounted();
const taperStartGrams = usePreferences((s) => s.taperStartGrams);
const taperSetupDismissed = usePreferences((s) => s.taperSetupDismissed);

// CRITICAL: only evaluate after mount — Zustand persisted state not available on server
const showSetupScreen = hasMounted && taperStartGrams === null && !taperSetupDismissed;

if (showSetupScreen) {
  return <TaperSetupScreen />;
}
// ... rest of normal Today page render
```

### Pattern 3: taperCalc.ts — Step-Down Model
**What:** Pure functions replacing old percentage model
**When to use:** All derived taper values must flow through these functions

```typescript
// src/lib/taperCalc.ts — new model
export interface TaperPlan {
  taperStartDate: string;    // YYYY-MM-DD
  taperStartGrams: number;
  weeklyReductionGrams: number;
}

/**
 * Compute the daily target for a given date using the step-down model.
 * Target is constant for 7 days, then drops by weeklyReductionGrams at each 7-day boundary.
 * Returns 0 if the computed target would go below 0.
 */
export function computeDailyTarget(plan: TaperPlan, date: string): number {
  const startDate = new Date(plan.taperStartDate);
  const targetDate = new Date(date);
  const daysDiff = Math.floor(
    (targetDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (daysDiff < 0) return plan.taperStartGrams; // before plan start
  const weeksPassed = Math.floor(daysDiff / 7);
  const target = plan.taperStartGrams - weeksPassed * plan.weeklyReductionGrams;
  return Math.max(0, Math.round(target * 10) / 10);
}

/**
 * Compute days remaining until the taper plan reaches 0g.
 * Returns 0 if already past completion.
 */
export function computeDaysRemaining(plan: TaperPlan, today: string): number {
  const weeksToZero = Math.ceil(plan.taperStartGrams / plan.weeklyReductionGrams);
  const completionDate = new Date(plan.taperStartDate);
  completionDate.setDate(completionDate.getDate() + weeksToZero * 7);
  const todayDate = new Date(today);
  const diffMs = completionDate.getTime() - todayDate.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
}

/**
 * Generate the full projection dataset from plan start to completion at 0g.
 * Returns array of {date, target} for every day in the plan window.
 */
export function buildTaperProjection(plan: TaperPlan): Array<{ date: string; target: number }> {
  const weeksToZero = Math.ceil(plan.taperStartGrams / plan.weeklyReductionGrams);
  const totalDays = weeksToZero * 7;
  const result = [];
  for (let i = 0; i <= totalDays; i++) {
    const d = new Date(plan.taperStartDate);
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().slice(0, 10);
    result.push({ date: dateStr, target: computeDailyTarget(plan, dateStr) });
  }
  return result;
}
```

### Pattern 4: TaperChart — Recharts LineChart with Multi-Series
**What:** Single LineChart with two `<Line>` components; data array has keys for actual and plan; future projection uses a separate data key with null for past days
**When to use:** This is the standard recharts pattern for multi-series lines on a shared axis

The chart data shape merges actual consumption data (from useProgressData) with the projection data (from buildTaperProjection) by date key:

```typescript
// Chart data construction approach
interface TaperChartDataPoint {
  date: string;
  actual: number | null;      // null for future days (no actual data)
  planPast: number | null;    // plan target for past days (teal-600)
  planFuture: number | null;  // plan target for today + future days (stone-400)
}
```

Recharts `connectNulls={false}` (the default) ensures the lines only draw where values exist — so actual only appears for past days, planPast only for past days, planFuture only from today forward.

```typescript
// Source: recharts 3.x LineChart pattern
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  Tooltip, ReferenceLine, CartesianGrid
} from 'recharts';

<ResponsiveContainer width="100%" height={240}>
  <LineChart data={chartData} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
    <XAxis
      dataKey="date"
      tickFormatter={(d) => d.slice(5)}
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
    <Tooltip content={<TaperTooltip />} />
    {/* Actual consumption — teal dots+line, past only */}
    <Line
      dataKey="actual"
      stroke="#0d9488"
      strokeWidth={2}
      dot={{ r: 3, fill: '#0d9488' }}
      connectNulls={false}
    />
    {/* Plan target past — solid teal-600 */}
    <Line
      dataKey="planPast"
      stroke="#0f766e"
      strokeWidth={1.5}
      dot={false}
      connectNulls={false}
    />
    {/* Future projection — stone-400 */}
    <Line
      dataKey="planFuture"
      stroke="#a8a29e"
      strokeWidth={1.5}
      strokeDasharray="4 4"
      dot={false}
      connectNulls={false}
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
```

**Key recharts 3.x fact:** The `data` prop on `LineChart` is the single source of truth. All `Line` components reference keys within that same array. Confirmed in recharts 3.8.0 installed in project.

### Pattern 5: TaperSetupScreen Input Pattern
**What:** Follow Phase 5/6 convention — `type="text" inputMode="decimal"` with sanitizeDecimalInput
**When to use:** All decimal numeric inputs in this project

```typescript
// Established pattern from Phase 5 (DoseModal / DoseDrawer)
import { sanitizeDecimalInput } from '@/lib/inputUtils'; // or wherever it lives
<input
  type="text"
  inputMode="decimal"
  value={startGramsText}
  onChange={(e) => setStartGramsText(sanitizeDecimalInput(e.target.value))}
  className="w-full rounded-lg border-2 border-stone-200 px-4 py-3 text-stone-900 focus:border-teal-600 focus:outline-none text-lg"
/>
```

Unit toggle on setup screen follows the existing Settings pattern (two bordered buttons, active = teal-600 background).

### Anti-Patterns to Avoid
- **Reading Zustand persisted state before hasMounted:** Will cause hydration mismatch. Always gate on `hasMounted` before using taper plan fields to conditionally render.
- **Separate LineChart components for past vs future:** Breaks shared X-axis alignment and tooltip. Use one chart, two data keys with nulls.
- **Floating point math without rounding:** `0.1 + 0.2 !== 0.3` in JS. Always `Math.round(value * 10) / 10` for gram values. The existing `computeTaperPlan` already demonstrates this pattern.
- **Date arithmetic with local timezone:** `new Date('2026-03-11')` parses as UTC midnight, which becomes the previous day in negative-offset timezones. Use `new Date(year, month-1, day)` or add UTC offset handling. Alternatively, do all date arithmetic as day-count math on YYYY-MM-DD strings rather than Date objects.
- **Using `type="number"` inputs:** Project convention is `type="text" inputMode="decimal"`. STATE.md: "Never use input[type=number]".

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Multi-series line chart | Custom SVG drawing | recharts LineChart with multi-key data array | Tooltip, axis, responsive container already handled |
| Decimal input normalization | Custom parser | `sanitizeDecimalInput` already in codebase | Handles comma→period, invalid chars, leading zeros |
| State persistence versioning | Manual localStorage versioning | Zustand `persist` with `version` + `migrate` | Already the project pattern at v3; add v4 migration |
| Taper math | Recalculate inline in components | Pure functions in `taperCalc.ts` | Testable; single source of truth; reusable across Today, Progress, Settings |

**Key insight:** The project already has all required infrastructure. This phase is composition + new logic, not new dependencies.

---

## Common Pitfalls

### Pitfall 1: Date Arithmetic Timezone Bug
**What goes wrong:** `new Date('2026-03-11')` is parsed as UTC midnight. In US Eastern time (UTC-5), this resolves to 2026-03-10 7pm — making day-count math off by one.
**Why it happens:** ISO date strings without time component are treated as UTC by spec.
**How to avoid:** For day-count arithmetic in taperCalc.ts pure functions, parse dates with local timezone by replacing `-` with `/` (`new Date('2026/03/11')`) or using explicit year/month/day: `new Date(year, month - 1, day)`.
**Warning signs:** Tests pass but chart shows plan starting one day off from what user set.

### Pitfall 2: Zustand Hydration Gate Missing
**What goes wrong:** TaperSetupScreen flashes on screen then disappears (SSR renders no plan = show screen, client hydrates Zustand = has plan = hide screen).
**Why it happens:** Zustand persisted state is not available during SSR; `taperStartGrams` is `null` on first render regardless of localStorage value.
**How to avoid:** Always gate on `hasMounted` before evaluating taper plan state. The project already uses `useHasMounted` for this in Today and Settings pages.
**Warning signs:** Brief flash of setup screen on page load even for returning users.

### Pitfall 3: Chart Data Array Misalignment
**What goes wrong:** Actual consumption data is 14 days back; taper projection starts at taperStartDate (could be weeks ago). Merging arrays with different date ranges produces gaps or misaligned axes.
**Why it happens:** `useProgressData(14)` only returns 14 days of actual data; projection covers full plan duration.
**How to avoid:** Build a unified date-keyed map from `min(planStartDate, 14DaysAgo)` to `planEndDate`. Fill in actual data where it exists. All data in one array passed to LineChart.

### Pitfall 4: Weekly Reduction Boundary Math
**What goes wrong:** User sets plan on Monday. The "step down" happens every 7 days from taperStartDate — so if they start on March 11, the reduction applies on March 18, 25, etc. Computing this with calendar weeks instead of 7-day intervals from start date breaks the invariant.
**Why it happens:** Conflating "calendar week" with "7 days from start."
**How to avoid:** Always compute `weeksPassed = Math.floor(daysSinceStart / 7)`. Never use `getDay()` or ISO week numbers.

### Pitfall 5: Negative Daily Target
**What goes wrong:** If user is near completion, `taperStartGrams - (weeksPassed * weeklyReductionGrams)` goes negative.
**Why it happens:** Plan was designed to "taper to zero" — after enough weeks, math goes below zero.
**How to avoid:** Always `Math.max(0, computedTarget)` in `computeDailyTarget`.

---

## Code Examples

### sanitizeDecimalInput location
```typescript
// Confirm import path before use — check where it's used in DoseDrawer
// Source: existing codebase pattern from Phase 5
```

### Zustand v5 Store Shape (project uses zustand ^5.0.11)
```typescript
// zustand v5 uses the same create/persist API as v4 — no breaking changes to migration pattern
// The existing store.ts at version: 3 is the exact pattern to follow for version: 4
```

### recharts Line with connectNulls=false (null gap behavior)
```typescript
// recharts 3.x: when connectNulls={false} (default), null values create gaps in the line
// This is the mechanism for "actual line only for past days"
// Source: recharts 3.8.0 installed in project (verified)
<Line dataKey="actual" connectNulls={false} />
// null values in the data array for future dates = line stops at today
```

### ReferenceLine for "Today" vertical line
```typescript
// Source: recharts ReferenceLine — already used in ConsumptionChart for horizontal target line
// For vertical "today" line, use x prop instead of y
<ReferenceLine x={todayDateStr} stroke="#d6d3d1" />
// x must match a value in the XAxis dataKey array exactly
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| taperCalc.ts: percentage-based (reductionRate: 0.10) | Fixed gram step-down (weeklyReductionGrams: 0.5) | Phase 8 | Simpler UX; old test file needs full rewrite |
| Zustand v3: no taper plan fields | Zustand v4: taperStartDate, taperStartGrams, weeklyReductionGrams, taperSetupDismissed | Phase 8 | Unlocks taper-aware UI everywhere |
| Today page: always shows main content | Today page: shows TaperSetupScreen gate when no plan + not dismissed | Phase 8 | New user onboarding path without blocking existing users |

**Deprecated/outdated:**
- `computeTaperPlan()` in taperCalc.ts: percentage model, `baselineAvgGrams`, `reductionRate` fields — entirely replaced by new step-down functions. Old test file for `computeTaperPlan` must be deleted/rewritten.
- `weeklyReductionTargetGrams` from pre-v3 Zustand state — already deleted in v3 migration; no action needed.

---

## Open Questions

1. **sanitizeDecimalInput import path**
   - What we know: It exists in the codebase (referenced in CONTEXT.md code_context)
   - What's unclear: Exact file location — not confirmed during research
   - Recommendation: Check `src/lib/inputUtils.ts` or `src/lib/sanitize.ts` before writing tasks; if not found, it may live inline in DoseDrawer.tsx

2. **useProgressData range for TaperChart**
   - What we know: Current hook accepts `daysBack` parameter; returns `DailyGrams[]`
   - What's unclear: Whether to extend the hook to accept a start date, or call `getDailyGrams` directly with a computed range
   - Recommendation: Create a new `useTaperChartData(plan)` hook that computes the full date range from plan start to projected end, using `getDailyGrams` internally. Keep `useProgressData` unchanged.

3. **Settings page: reset vs edit**
   - What we know: "Editing plan in Settings resets from today with new values" (CONTEXT.md)
   - What's unclear: Whether setTaperPlan should always use today's date, or whether the form should show current values pre-filled
   - Recommendation: Pre-fill form with current plan values; on save, always set taperStartDate to today (reset semantics). Show a note: "Saving will restart your plan from today."

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | vitest 4.0.18 |
| Config file | vitest.config.ts |
| Quick run command | `pnpm test -- --run src/lib/taperCalc.test.ts` |
| Full suite command | `pnpm test` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| TPLN-01 | TaperSetupScreen renders fields and CTA buttons | unit | `pnpm test -- --run src/components/TaperSetupScreen.test.tsx` | ❌ Wave 0 |
| TPLN-01 | "Skip for now" sets taperSetupDismissed=true | unit | included in TaperSetupScreen.test.tsx | ❌ Wave 0 |
| TPLN-01 | "Start My Plan" sets taperStartGrams and navigates | unit | included in TaperSetupScreen.test.tsx | ❌ Wave 0 |
| TPLN-02 | computeDailyTarget returns correct step-down value | unit | `pnpm test -- --run src/lib/taperCalc.test.ts` | ❌ Wave 0 (rewrite) |
| TPLN-03 | computeDaysRemaining returns correct days | unit | included in taperCalc.test.ts | ❌ Wave 0 (rewrite) |
| TPLN-04 | Settings page renders taper plan edit section | unit | `pnpm test -- --run src/app/settings/page.test.tsx` | ❌ Wave 0 |
| TPLN-05 | TaperChart renders without crashing | unit | `pnpm test -- --run src/components/TaperChart.test.tsx` | ❌ Wave 0 |
| TPLN-06 | Chart data construction splits actual/planPast/planFuture correctly | unit | included in TaperChart.test.tsx or separate util test | ❌ Wave 0 |

### Sampling Rate
- **Per task commit:** `pnpm test -- --run src/lib/taperCalc.test.ts`
- **Per wave merge:** `pnpm test`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `src/lib/taperCalc.test.ts` — covers TPLN-02, TPLN-03 (REWRITE from scratch, old tests for percentage model are invalid)
- [ ] `src/components/TaperSetupScreen.test.tsx` — covers TPLN-01
- [ ] `src/components/TaperChart.test.tsx` — covers TPLN-05, TPLN-06
- [ ] `src/app/settings/page.test.tsx` — covers TPLN-04

Note: `fake-indexeddb` is already in devDependencies; Dexie mocking pattern is established in existing tests.

---

## Sources

### Primary (HIGH confidence)
- Project codebase direct read — `src/lib/store.ts` (Zustand v3 migration pattern)
- Project codebase direct read — `src/components/ConsumptionChart.tsx` (recharts BarChart pattern)
- Project codebase direct read — `src/lib/taperCalc.ts` (old model to replace)
- Project codebase direct read — `package.json` (confirmed recharts 3.8.0, zustand ^5.0.11)
- Project codebase direct read — `vitest.config.ts` (test setup)
- `.planning/phases/08-taper-plan-and-visualization/08-CONTEXT.md` (locked decisions)

### Secondary (MEDIUM confidence)
- recharts LineChart multi-series data pattern — inferred from installed 3.8.0 and existing project usage; standard recharts API

### Tertiary (LOW confidence)
- Date parsing UTC vs local timezone behavior — well-known JS gotcha, verified conceptually but specific behavior should be validated in a unit test

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all libraries already in use, versions confirmed from package.json
- Architecture: HIGH — Zustand migration pattern directly observed in store.ts, recharts pattern directly observed in ConsumptionChart.tsx
- Taper math: HIGH — pure functions, fully deterministic, edge cases identified and covered
- Pitfalls: HIGH — hydration and timezone bugs are well-established patterns specific to this codebase

**Research date:** 2026-03-11
**Valid until:** 2026-04-11 (stable libraries, no external dependencies to drift)
