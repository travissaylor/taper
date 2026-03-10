# Phase 3: Onboarding, Taper Plan, and Goals - Research

**Researched:** 2026-03-10
**Domain:** Multi-step onboarding flow, baseline state machine, taper plan calculation, soft goals, permanent milestone engine — all on the established Next.js 16 + Dexie 4 + Zustand 5 stack
**Confidence:** HIGH

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| ONBD-01 | New user goes through onboarding: unit config → baseline week → taper plan → soft goals | Multi-step state machine in Zustand; each step is a distinct screen fragment rendered inside an onboarding route or modal gate |
| ONBD-02 | Baseline week: user logs naturally for 5-7 days with no goals or targets shown | `onboardingPhase` field in Zustand; Today screen conditionally renders "baseline mode" UI when phase === 'baseline' |
| ONBD-03 | App clearly communicates baseline purpose ("learning your pattern") | Informational banner/card replaces SummaryCard goal row during baseline phase; copy: "Learning your pattern" |
| ONBD-04 | After baseline, app suggests taper schedule based on ~10% weekly reduction from average | Compute 7-day average from Dexie query; derive weeklyTarget = avg × 0.9; store in Zustand or Dexie settings |
| ONBD-05 | User can accept, adjust, or ignore the suggested taper plan | TaperPlanCard with three action buttons; numeric input for adjustment; "skip for now" persists null plan |
| PLAN-01 | User can set a soft goal: reduce total daily amount | DailyAmountGoal stored in Dexie settings or Zustand; shown as directional bar on Today screen |
| PLAN-02 | User can set a soft goal: reduce number of doses per day | DoseFrequencyGoal stored alongside DailyAmountGoal |
| PLAN-03 | User can set a soft goal: push first dose later each day | FirstDoseTimeGoal (target hour) stored alongside other goals |
| PLAN-04 | Goals are framed as directional progress, not binary pass/fail | UI uses trend language ("earlier / later", "more / less") never "failed"; progress shown as distance traveled, not hit/miss |
| MILE-01 | User earns permanent milestones that cannot be lost | Milestones stored as a Dexie table with `earnedAt` timestamp; never deleted; checked on every dose/craving write |
| MILE-02 | Milestones based on cumulative facts (e.g., "first day under 10g", "first time waiting until noon") | Rule engine evaluates 8-12 named predicates against historical Dexie data; once earned, stored permanently |
| MILE-03 | A bad day does not erase any earned milestone | Architecture guarantee: milestones table only ever has rows added, never deleted or modified |
</phase_requirements>

---

## Summary

Phase 3 adds three interconnected subsystems on top of the already-complete data and logging foundation: (1) an **onboarding state machine** that gates new users through four steps before showing any targets, (2) a **taper plan engine** that computes a 10% weekly reduction target from baseline average and lets the user accept/adjust/skip, and (3) a **goals + milestone system** that tracks directional soft goals and awards permanent cumulative milestones.

All work is pure UI and business logic layered onto the existing Dexie schema with minor additions. No new production dependencies are needed. The onboarding gate is implemented as a Zustand state machine (`onboardingPhase` enum) that the layout checks on mount to redirect new users. The taper calculation is a simple arithmetic computation over a Dexie date-range query. Goals are stored in Zustand (small scalar values, same pattern as `unit` and `capsuleWeight`). Milestones are stored in a new Dexie table with an append-only invariant enforced by the milestone engine.

The most important design insight for this phase: **milestones must never be derived at render time from raw data** (which would make them disappear if data changed). They must be written once to the DB and never touched again. The milestone engine runs as a side-effect after every dose write, checks each predicate once, and calls `db.milestones.add()` only when a milestone has not yet been earned.

**Primary recommendation:** Implement the onboarding gate as a Zustand-driven conditional render in `layout.tsx` (not a redirect), store goals in Zustand persist alongside existing preferences, use a new Dexie `milestones` table with append-only writes, and place the taper calculation in a pure utility function tested independently of the UI.

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| dexie | ^4.3.0 | Milestone storage (new table) + baseline data queries | Already installed; EntityTable pattern established |
| dexie-react-hooks | ^4.2.0 | `useLiveQuery` for milestone list, baseline progress | Already installed |
| zustand | ^5.0.11 | Onboarding phase state machine, goal values | Already installed; `usePreferences` store is the right home for new scalar fields |
| next | 16.1.6 | App Router, conditional rendering gate | Project foundation |
| tailwindcss | ^4 | Styling | Established green palette |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @testing-library/react | ^16.3.2 | Component tests for onboarding screens, milestone cards | All new components |
| fake-indexeddb | ^6.2.5 | Dexie mocking in Vitest | Any test touching the milestones table |
| vitest | ^4.0.18 | Test runner | Already configured |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Zustand for goals | Dexie settings table | Zustand is fine for scalar goals (3 numbers); Dexie adds complexity. Use Dexie only if goals need history — they don't in v1. |
| Onboarding gate in layout | Dedicated `/onboarding` route | Route-based is cleaner for deep links but adds routing complexity. Layout gate is simpler and this is a single-user PWA. |
| Inline milestone checks after dose save | Background worker / scheduled check | Background worker is overkill; checking 8-12 simple predicates synchronously after each write is negligible cost. |

**No new production dependencies needed.** All required libraries are already installed.

---

## Architecture Patterns

### Recommended Project Structure

```
src/
├── app/
│   ├── layout.tsx              # Add onboarding gate (conditional render)
│   ├── page.tsx                # Today screen — add baseline-mode conditional UI
│   ├── onboarding/
│   │   └── page.tsx            # NEW: multi-step onboarding flow
│   ├── history/                # Unchanged
│   └── settings/               # Unchanged
├── components/
│   ├── OnboardingGate.tsx       # NEW: wraps children, shows onboarding if needed
│   ├── OnboardingFlow.tsx       # NEW: step controller (unit → baseline → plan → goals)
│   ├── BaselineBanner.tsx       # NEW: "Learning your pattern" state for Today screen
│   ├── TaperPlanCard.tsx        # NEW: accept/adjust/skip taper suggestion
│   ├── GoalSetupCard.tsx        # NEW: three goal pickers with directional framing
│   └── MilestoneCard.tsx        # NEW: displays earned milestone with description
├── hooks/
│   ├── useBaselineStats.ts      # NEW: 7-day dose average from Dexie
│   ├── useMilestones.ts         # NEW: useLiveQuery on milestones table
│   └── useOnboardingPhase.ts    # NEW: derives current step from Zustand + data readiness
├── lib/
│   ├── db.ts                    # MODIFY: add milestones table (db version bump)
│   ├── store.ts                 # MODIFY: add onboardingPhase, goals fields
│   ├── taperCalc.ts             # NEW: pure taper plan computation
│   ├── milestoneEngine.ts       # NEW: predicate evaluator, called after dose writes
│   └── dateUtils.ts             # Unchanged
```

### Pattern 1: Onboarding Phase State Machine (Zustand)

**What:** `onboardingPhase` enum in Zustand controls what the user sees. The gate in layout checks this and conditionally renders the onboarding flow overlay.
**When to use:** Any time the app needs to gate features behind sequential setup steps.

```typescript
// src/lib/store.ts additions
export type OnboardingPhase =
  | 'unit_setup'      // Step 1: pick grams or capsules
  | 'baseline'        // Step 2: log naturally for 5-7 days (no targets)
  | 'taper_plan'      // Step 3: review and accept/adjust/skip taper suggestion
  | 'goal_setup'      // Step 4: pick soft goals
  | 'complete';       // Normal app use

interface PreferencesState {
  // ... existing fields ...
  onboardingPhase: OnboardingPhase;
  // goals (null = not set)
  dailyAmountGoalGrams: number | null;
  dailyDoseCountGoal: number | null;
  firstDoseHourGoal: number | null;  // 0-23 hour target
  // taper plan
  weeklyReductionTargetGrams: number | null;  // null = skipped
  setOnboardingPhase: (phase: OnboardingPhase) => void;
  setDailyAmountGoal: (grams: number | null) => void;
  setDailyDoseCountGoal: (count: number | null) => void;
  setFirstDoseHourGoal: (hour: number | null) => void;
  setWeeklyReductionTarget: (grams: number | null) => void;
}
```

Note: `onboardingComplete: boolean` already exists in the store. Replace it with `onboardingPhase: OnboardingPhase` — `onboardingPhase === 'complete'` is the equivalent check. Keep backward compatibility by treating existing `onboardingComplete: true` as `phase: 'complete'` during migration.

### Pattern 2: Onboarding Gate in layout.tsx

**What:** `OnboardingGate` wraps `{children}` in layout; renders the onboarding flow overlay when phase is not `'complete'`. Does not redirect — avoids URL changes that confuse PWA back-navigation.
**When to use:** Feature gates that should intercept every page.

```typescript
// src/components/OnboardingGate.tsx
'use client';
import { usePreferences } from '@/lib/store';
import { useHasMounted } from '@/hooks/useHasMounted';
import { OnboardingFlow } from './OnboardingFlow';

export function OnboardingGate({ children }: { children: React.ReactNode }) {
  const hasMounted = useHasMounted();
  const phase = usePreferences((s) => s.onboardingPhase);

  // SSR safety: render children during SSR to avoid layout shift
  // After mount, if phase is not complete, show onboarding overlay
  if (!hasMounted || phase === 'complete') {
    return <>{children}</>;
  }

  return (
    <>
      {children}  {/* Render behind so state is available */}
      <div className="fixed inset-0 z-50 bg-green-50">
        <OnboardingFlow currentPhase={phase} />
      </div>
    </>
  );
}
```

### Pattern 3: Baseline Readiness Detection

**What:** App auto-advances from `'baseline'` to `'taper_plan'` when the user has 5+ days of dose data in the past 7 days.
**When to use:** Whenever a step's completion is data-driven rather than user-triggered.

```typescript
// src/hooks/useBaselineStats.ts
import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo } from 'react';
import { db } from '@/lib/db';
import { startOfDay } from '@/lib/dateUtils';

export interface BaselineStats {
  dayCount: number;          // distinct days with at least one dose
  avgDailyGrams: number;     // mean of daily totals
  isReady: boolean;          // 5+ days with data
  doses: import('@/lib/db').Dose[];
}

export function useBaselineStats(): BaselineStats | undefined {
  const sevenDaysAgoISO = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    d.setHours(0, 0, 0, 0);
    return d.toISOString();
  }, []);

  const doses = useLiveQuery(
    () => db.doses.where('timestamp').aboveOrEqual(sevenDaysAgoISO).toArray(),
    [sevenDaysAgoISO]
  );

  if (doses === undefined) return undefined;

  // Group by YYYY-MM-DD to count distinct days
  const byDay = new Map<string, number>();
  for (const dose of doses) {
    const day = dose.timestamp.slice(0, 10); // "YYYY-MM-DD"
    byDay.set(day, (byDay.get(day) ?? 0) + dose.gramsEquivalent);
  }

  const dayCount = byDay.size;
  const avgDailyGrams = dayCount > 0
    ? Array.from(byDay.values()).reduce((a, b) => a + b, 0) / dayCount
    : 0;

  return { dayCount, avgDailyGrams, isReady: dayCount >= 5, doses };
}
```

### Pattern 4: Taper Calculation (Pure Function)

**What:** Stateless function mapping baseline average to a weekly reduction target. Trivially testable.
**When to use:** Any numeric reduction plan computation.

```typescript
// src/lib/taperCalc.ts

export interface TaperPlan {
  baselineAvgGrams: number;  // measured daily average
  weeklyTargetGrams: number; // first week's daily target
  reductionRate: number;     // 0.10 = 10%
}

/**
 * Compute a ~10% weekly taper plan from a daily baseline average.
 * Result is rounded to 1 decimal place.
 */
export function computeTaperPlan(avgDailyGrams: number, reductionRate = 0.1): TaperPlan {
  const weeklyTargetGrams = Math.round((avgDailyGrams * (1 - reductionRate)) * 10) / 10;
  return {
    baselineAvgGrams: Math.round(avgDailyGrams * 10) / 10,
    weeklyTargetGrams,
    reductionRate,
  };
}
```

### Pattern 5: Milestone Engine (Append-Only)

**What:** A set of named predicates checked after each dose write. Writes a single row to the `milestones` Dexie table on first satisfaction. Never deletes or updates milestone rows.
**When to use:** Any achievement system where the invariant is "once earned, permanent."

```typescript
// src/lib/milestoneEngine.ts
import { db } from '@/lib/db';

export interface Milestone {
  id: string;         // e.g., 'first_day_under_10g'
  earnedAt: string;   // ISO 8601
  label: string;      // Human-readable: "First day under 10g"
  description: string;
}

// Full list of v1 milestones
export const MILESTONE_DEFINITIONS = [
  {
    id: 'first_dose_logged',
    label: 'First dose logged',
    description: 'You started tracking — the most important step.',
  },
  {
    id: 'first_craving_logged',
    label: 'First craving resisted',
    description: 'You felt the urge and chose to log it instead.',
  },
  {
    id: 'five_days_logged',
    label: 'Five days of data',
    description: 'You have a week's worth of honest data.',
  },
  {
    id: 'first_day_under_baseline',
    label: 'First day below your baseline',
    description: 'You had a lighter day than your starting average.',
  },
  {
    id: 'first_dose_after_noon',
    label: 'First dose after noon',
    description: 'You waited until the afternoon for your first dose.',
  },
  {
    id: 'taper_plan_accepted',
    label: 'Taper plan set',
    description: 'You have a reduction goal. Progress starts here.',
  },
] as const;

export type MilestoneId = typeof MILESTONE_DEFINITIONS[number]['id'];

/**
 * Run after every dose write. Checks all unearned milestones.
 * Adds to DB only — never removes. Safe to call multiple times.
 */
export async function evaluateMilestones(): Promise<void> {
  const earned = new Set(
    (await db.milestones.toArray()).map((m) => m.id)
  );

  const doses = await db.doses.toArray();
  const cravings = await db.cravings.toArray();

  const toEarn: Array<{ id: string; label: string; description: string }> = [];

  // first_dose_logged
  if (!earned.has('first_dose_logged') && doses.length >= 1) {
    toEarn.push(MILESTONE_DEFINITIONS.find((d) => d.id === 'first_dose_logged')!);
  }

  // first_craving_logged
  if (!earned.has('first_craving_logged') && cravings.length >= 1) {
    toEarn.push(MILESTONE_DEFINITIONS.find((d) => d.id === 'first_craving_logged')!);
  }

  // five_days_logged
  if (!earned.has('five_days_logged')) {
    const distinctDays = new Set(doses.map((d) => d.timestamp.slice(0, 10)));
    if (distinctDays.size >= 5) {
      toEarn.push(MILESTONE_DEFINITIONS.find((d) => d.id === 'five_days_logged')!);
    }
  }

  // Add more predicates here...

  const now = new Date().toISOString();
  for (const def of toEarn) {
    // put() is idempotent — safe in race conditions (id is the key)
    await db.milestones.put({ id: def.id, earnedAt: now, label: def.label, description: def.description });
  }
}
```

**Key:** Use `db.milestones.put()` (not `add()`) — `put` is idempotent when `id` is the primary key. This prevents duplicate rows if `evaluateMilestones` is called concurrently.

### Pattern 6: Dexie Schema Migration for Milestones Table

**What:** Add the `milestones` table via a new db version. Dexie handles migrations automatically.
**When to use:** Whenever adding a new table to an established database.

```typescript
// src/lib/db.ts — add to existing file

export interface Milestone {
  id: string;        // primary key (milestone slug)
  earnedAt: string;  // ISO 8601
  label: string;
  description: string;
}

// Update db constant:
const db = new Dexie('TaperDB') as Dexie & {
  doses: EntityTable<Dose, 'id'>;
  cravings: EntityTable<Craving, 'id'>;
  settings: EntityTable<Setting, 'key'>;
  milestones: EntityTable<Milestone, 'id'>;
};

// Existing version stays unchanged (critical — do not modify)
db.version(1).stores({
  doses: '++id, timestamp, unit',
  cravings: '++id, timestamp',
  settings: 'key',
});

// NEW: version 2 adds milestones
db.version(2).stores({
  doses: '++id, timestamp, unit',
  cravings: '++id, timestamp',
  settings: 'key',
  milestones: 'id',  // id is the primary key (no autoincrement)
});
```

Dexie runs the version upgrade automatically when the user opens the app after the update. The existing data in v1 tables is unaffected.

### Pattern 7: Baseline Mode in Today Screen

**What:** Today screen renders differently based on `onboardingPhase`. During `'baseline'`, the goal/target row is hidden and replaced with a calm informational message.
**When to use:** Any conditional UI that depends on onboarding state.

```typescript
// src/app/page.tsx modification
const phase = usePreferences((s) => s.onboardingPhase);
const hasMounted = useHasMounted();
const isBaseline = hasMounted && phase === 'baseline';

// In JSX:
{isBaseline ? (
  <BaselineBanner />
) : (
  <SummaryCard ... />
)}
```

`BaselineBanner` shows:
- Large calm text: "Learning your pattern"
- Subtext: "Keep logging naturally. Your taper plan will be ready in a few days."
- No progress indicators, no targets, no numbers except today's running total

### Anti-Patterns to Avoid

- **Storing milestones only in Zustand:** Zustand localStorage has a size limit and can be cleared by the user. Milestones must be in IndexedDB.
- **Deriving milestones at render time from dose history:** This recalculates them every render and they "disappear" if doses are deleted. Write them once to DB.
- **Using `db.milestones.add()` instead of `put()`:** `add()` throws if the key already exists. `put()` is idempotent — critical for the append-only invariant under concurrent writes.
- **Checking `onboardingComplete: boolean` after adding phase field:** Migrate the old boolean or keep both in sync. Prefer the phase enum — it carries more information.
- **Redirecting to `/onboarding` route in layout:** In a PWA, URL changes trigger app shell reloads and confuse back-navigation. Use a fixed overlay (`z-50`) instead.
- **Running milestone engine inside a `useLiveQuery` callback:** Dexie prohibits writes inside reactive query callbacks. Call `evaluateMilestones()` from the `onConfirm` handler in `DoseModal`, not inside any Dexie hook.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Reactive milestone list | Manual DOM update after each dose write | `useLiveQuery` on `db.milestones` | Automatically re-renders when `evaluateMilestones()` writes a new row |
| Baseline average over date range | Custom JS date arithmetic | Dexie `.where('timestamp').between()` + `slice(0, 10)` grouping | Date range query is O(log n) via existing index |
| Zustand field hydration guard | Custom localStorage read | `useHasMounted()` hook | Already established — use the same pattern for new goal fields |
| Taper percentage arithmetic | Inline math in component | `computeTaperPlan()` pure function in `taperCalc.ts` | Pure function is independently testable; keeps component code clean |
| Onboarding step routing | React Router or Next.js nested routes | `currentPhase` prop to `OnboardingFlow` component | Step transitions are instant in-memory state changes; no URL needed |

**Key insight:** Milestones are write-once facts about historical data. The architecture guarantee (append-only Dexie table, `put()` idempotence) is far simpler and more reliable than any derived/computed approach.

---

## Common Pitfalls

### Pitfall 1: Milestone Engine Called Inside useLiveQuery

**What goes wrong:** Developer writes `evaluateMilestones()` inside a `useLiveQuery` callback to "automatically" run after data changes. Dexie throws a "Reads not allowed" or transaction error.
**Why it happens:** `useLiveQuery` callbacks run inside Dexie's change-detection context, which does not allow nested writes.
**How to avoid:** Call `evaluateMilestones()` as an `await` inside the dose confirm handler, after `db.doses.add()` resolves. It runs outside any Dexie transaction.
**Warning signs:** "Uncaught (in promise)" Dexie transaction errors appearing in console when a dose is saved.

### Pitfall 2: Zustand Persist Migration — Old onboardingComplete Field

**What goes wrong:** Existing users have `onboardingComplete: boolean` stored in `taper-preferences` localStorage. After adding `onboardingPhase: OnboardingPhase`, their store rehydrates with `onboardingComplete: true` but `onboardingPhase: undefined`.
**Why it happens:** Zustand `persist` merges stored state with initial state; new fields default to initial value, but old fields remain.
**How to avoid:** Either keep both fields (`onboardingPhase` derived from `onboardingComplete` on first read), or add a Zustand `persist` `migrate` function:
```typescript
// In persist options:
migrate: (persistedState: unknown, version: number) => {
  const s = persistedState as Record<string, unknown>;
  if (version < 2 && s.onboardingComplete === true) {
    s.onboardingPhase = 'complete';
  }
  return s as PreferencesState;
},
version: 2,
```
**Warning signs:** User who completed Phase 1/2 onboarding sees the onboarding flow again after deploying Phase 3.

### Pitfall 3: Baseline Stats Hook Returns Stale sevenDaysAgo

**What goes wrong:** `sevenDaysAgoISO` computed with `useMemo([], [])` on app boot. If the app stays open across midnight, the 7-day window doesn't slide forward.
**Why it happens:** `useMemo` with empty deps never recomputes.
**How to avoid:** For a PWA, this is an acceptable trade-off (user will reopen app). Document this limitation. Alternatively, use day-of-week derived from a live clock — but this adds complexity not warranted by v1 scope.
**Warning signs:** Baseline window appears shorter than 7 days for users who had the app open across midnight without reload.

### Pitfall 4: Dexie Version Downgrade Crash

**What goes wrong:** During development, developer creates db version 2 then reverts to version 1. Dexie throws "VersionError: The requested version is less than the existing version" when reopening the DB.
**Why it happens:** Dexie versions are immutable once written to IndexedDB.
**How to avoid:** Never reduce the version number. During dev, clear `localStorage` and IndexedDB in DevTools if you need to test a clean v1 state. In production, always increment.
**Warning signs:** "VersionError" in console on app load.

### Pitfall 5: OnboardingGate Causes Hydration Mismatch

**What goes wrong:** `OnboardingGate` reads `onboardingPhase` from Zustand on first render. Server renders `children` (phase is always `unit_setup` on server). Client rehydrates with `complete` from localStorage. React sees a mismatch and throws hydration error or flickers.
**Why it happens:** Zustand `persist` data is only available after mount.
**How to avoid:** Use the established `useHasMounted()` guard — render `children` unconditionally during SSR; only apply the gate after mount. This is the same pattern already used for `displayUnit` in `page.tsx`.
**Warning signs:** "Hydration failed because the initial UI does not match what was rendered on the server" error in console.

### Pitfall 6: TaperPlanCard Shows NaN for Users With No Gram Data

**What goes wrong:** `avgDailyGrams` is 0 when no doses exist (edge case: user navigates directly to taper plan step). `computeTaperPlan(0)` returns `weeklyTargetGrams: 0`.
**Why it happens:** New user who skips logging hits the taper plan step.
**How to avoid:** Gate the taper plan step behind `isReady: true` from `useBaselineStats`. If somehow reached without data, show "Not enough data yet — keep logging for a few more days" fallback card.

### Pitfall 7: Goals as Integers When grams Are Floats

**What goes wrong:** `dailyAmountGoalGrams` stored as integer (e.g., "10g") but user's baseline is "7.3g". 10% reduction target is 6.57g — integer goal is too coarse.
**Why it happens:** Input validation rounds to integers.
**How to avoid:** Store all gram goals as floats. Round for display only. Use `toFixed(1)` for display (1 decimal place is sufficient precision).

---

## Code Examples

### Taper Plan Calculation (Pure, Testable)

```typescript
// Source: taperCalc.ts — established pure-function pattern
import { computeTaperPlan } from '@/lib/taperCalc';

// Usage in TaperPlanCard:
const plan = computeTaperPlan(baselineStats.avgDailyGrams);
// plan.weeklyTargetGrams is the suggested first-week daily target
// plan.baselineAvgGrams is shown as "your current average"
```

### Evaluating Milestones After a Dose Write

```typescript
// In DoseModal.tsx — existing confirm handler
async function handleConfirm() {
  await db.doses.add({ ... });
  await evaluateMilestones();  // append-only; safe to await
  onClose();
}
```

### Reading Milestones Reactively

```typescript
// src/hooks/useMilestones.ts
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';

export function useMilestones() {
  return useLiveQuery(
    () => db.milestones.orderBy('earnedAt').toArray(),
    []
  );
}
// Returns undefined on first render (loading), then array of earned milestones
```

### Onboarding Step Advancement

```typescript
// In OnboardingFlow.tsx — step completion handlers
const setPhase = usePreferences((s) => s.setOnboardingPhase);

function handleUnitSetupComplete() {
  setPhase('baseline');
}

function handleBaselineComplete() {
  setPhase('taper_plan');
}

function handleTaperPlanComplete() {
  setPhase('goal_setup');
}

function handleGoalSetupComplete() {
  setPhase('complete');
  // Milestone: onboarding complete
  evaluateMilestones();
}
```

### Baseline Stats Query

```typescript
// Already shown above in Pattern 3 — key line:
const byDay = new Map<string, number>();
for (const dose of doses) {
  const day = dose.timestamp.slice(0, 10); // ISO date portion "YYYY-MM-DD"
  byDay.set(day, (byDay.get(day) ?? 0) + dose.gramsEquivalent);
}
const isReady = byDay.size >= 5;
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Streak counters in recovery apps | Permanent cumulative milestones | 2018-present (ACT/CBT research) | Eliminates shame spirals; Phase 3 implements this directly |
| Hard goals with pass/fail | Directional soft goals ("push first dose later") | 2020-present harm-reduction practice | PLAN-04 captures this framing requirement |
| Boolean `isOnboardingComplete` flag | Phase enum with named steps | General pattern | Enables partial completion recovery; makes each step independently addressable |
| Derived achievement state | Persisted achievement records | Standard game achievement design | Permanence guarantee; MILE-03 requires this |

**Deprecated/outdated for this project:**
- `onboardingComplete: boolean` in store.ts — functionally replaced by `onboardingPhase === 'complete'`. Must handle migration as described in Pitfall 2.

---

## Open Questions

1. **How many milestones should v1 include?**
   - What we know: Requirements specify cumulative-fact milestones like "first day under 10g" and "first time waiting until noon." The full list is at Claude's discretion.
   - What's unclear: Whether the list should be hard-coded or data-driven (e.g., "first day under your baseline" requires knowing the baseline at time of evaluation).
   - Recommendation: Hard-code 6-8 milestones in `milestoneEngine.ts`. Avoid milestones that require a dynamic threshold (like exact baseline value) in v1 to keep the logic simple. "First day with fewer doses than your baseline count" is simpler to implement than percentage-based thresholds.

2. **Should the baseline period be exactly 7 days or 5-7 days flexible?**
   - What we know: Requirements say "5-7 days." `useBaselineStats` above uses `isReady: dayCount >= 5`.
   - What's unclear: Whether to auto-advance at day 5 or let the user stay in baseline longer (up to 7+).
   - Recommendation: Auto-advance when `dayCount >= 5` but let the user manually stay in baseline up to day 7. Show a prompt at day 5: "You have 5 days of data — ready to see your plan?" with a "Not yet" option. Auto-advance at day 7 regardless.

3. **Where should the Milestones display live in the app?**
   - What we know: Phase 3 builds the milestone engine but Phase 4 (progress visualization) is where charts live. Milestones could go on a dedicated tab or as cards on the Today screen.
   - What's unclear: Whether to add a 4th "Progress" tab in this phase or surface milestones on the Today screen.
   - Recommendation: For Phase 3, show earned milestones as scrollable cards below the goals section on the Today screen (after `OnboardingGate` is complete). Keep the tab bar at 3 tabs (Today / History / Settings) — a 4th tab belongs in Phase 4's scope.

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.0.18 + @testing-library/react 16.3.2 |
| Config file | `vitest.config.ts` (jsdom environment, `@` alias configured) |
| Quick run command | `npx vitest run` |
| Full suite command | `npx vitest run --coverage` |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|--------------|
| ONBD-01 | Zustand store has `onboardingPhase` field with all valid enum values | unit | `npx vitest run src/lib/store.test.ts` | ✅ (modify existing) |
| ONBD-01 | `setOnboardingPhase` advances through all steps | unit | `npx vitest run src/lib/store.test.ts` | ✅ (modify existing) |
| ONBD-01 | `OnboardingGate` renders children when phase is 'complete' | unit | `npx vitest run src/components/OnboardingGate.test.tsx` | ❌ Wave 0 |
| ONBD-01 | `OnboardingGate` renders onboarding overlay when phase is not 'complete' | unit | `npx vitest run src/components/OnboardingGate.test.tsx` | ❌ Wave 0 |
| ONBD-02 | `BaselineBanner` renders during baseline phase, not SummaryCard | unit | `npx vitest run src/app/page.test.tsx` | ✅ (modify existing) |
| ONBD-03 | `BaselineBanner` contains "Learning your pattern" text | unit | `npx vitest run src/components/BaselineBanner.test.tsx` | ❌ Wave 0 |
| ONBD-04 | `computeTaperPlan(10)` returns `weeklyTargetGrams: 9` (10% reduction) | unit | `npx vitest run src/lib/taperCalc.test.ts` | ❌ Wave 0 |
| ONBD-04 | `useBaselineStats` correctly groups doses by day and computes average | unit | `npx vitest run src/hooks/useBaselineStats.test.ts` | ❌ Wave 0 |
| ONBD-04 | `isReady` is true when 5+ distinct days have data | unit | `npx vitest run src/hooks/useBaselineStats.test.ts` | ❌ Wave 0 |
| ONBD-05 | `TaperPlanCard` renders accept/adjust/skip buttons | unit | `npx vitest run src/components/TaperPlanCard.test.tsx` | ❌ Wave 0 |
| ONBD-05 | Accepting sets `weeklyReductionTargetGrams` in Zustand | unit | `npx vitest run src/components/TaperPlanCard.test.tsx` | ❌ Wave 0 |
| ONBD-05 | Skipping sets `weeklyReductionTargetGrams` to null in Zustand | unit | `npx vitest run src/components/TaperPlanCard.test.tsx` | ❌ Wave 0 |
| PLAN-01 | `dailyAmountGoalGrams` stored and retrieved from Zustand | unit | `npx vitest run src/lib/store.test.ts` | ✅ (modify existing) |
| PLAN-02 | `dailyDoseCountGoal` stored and retrieved from Zustand | unit | `npx vitest run src/lib/store.test.ts` | ✅ (modify existing) |
| PLAN-03 | `firstDoseHourGoal` stored and retrieved from Zustand | unit | `npx vitest run src/lib/store.test.ts` | ✅ (modify existing) |
| PLAN-04 | `GoalSetupCard` contains directional framing text (no "fail" language) | unit | `npx vitest run src/components/GoalSetupCard.test.tsx` | ❌ Wave 0 |
| MILE-01 | `evaluateMilestones` writes to `milestones` table; never deletes | unit | `npx vitest run src/lib/milestoneEngine.test.ts` | ❌ Wave 0 |
| MILE-01 | `db.milestones` table exists in Dexie v2 schema | unit | `npx vitest run src/lib/db.test.ts` | ✅ (modify existing) |
| MILE-02 | `first_dose_logged` milestone earned after first dose write | unit | `npx vitest run src/lib/milestoneEngine.test.ts` | ❌ Wave 0 |
| MILE-02 | `five_days_logged` milestone earned after 5 distinct days of data | unit | `npx vitest run src/lib/milestoneEngine.test.ts` | ❌ Wave 0 |
| MILE-03 | Calling `evaluateMilestones()` again after deleting a dose does not remove earned milestones | unit | `npx vitest run src/lib/milestoneEngine.test.ts` | ❌ Wave 0 |
| MILE-03 | `db.milestones.put()` is idempotent — duplicate calls produce one row | unit | `npx vitest run src/lib/milestoneEngine.test.ts` | ❌ Wave 0 |

### Sampling Rate
- **Per task commit:** `npx vitest run` (full suite — currently < 1 second)
- **Per wave merge:** `npx vitest run`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps

- [ ] `src/lib/taperCalc.ts` + `src/lib/taperCalc.test.ts` — pure computation; covers ONBD-04 calculation
- [ ] `src/lib/milestoneEngine.ts` + `src/lib/milestoneEngine.test.ts` — append-only engine; covers MILE-01, MILE-02, MILE-03
- [ ] `src/hooks/useBaselineStats.ts` + `src/hooks/useBaselineStats.test.ts` — Dexie date-range query + grouping; covers ONBD-04 data side
- [ ] `src/components/OnboardingGate.tsx` + `src/components/OnboardingGate.test.tsx` — gate rendering; covers ONBD-01
- [ ] `src/components/BaselineBanner.tsx` + `src/components/BaselineBanner.test.tsx` — "Learning your pattern" UI; covers ONBD-03
- [ ] `src/components/TaperPlanCard.tsx` + `src/components/TaperPlanCard.test.tsx` — accept/adjust/skip; covers ONBD-05
- [ ] `src/components/GoalSetupCard.tsx` + `src/components/GoalSetupCard.test.tsx` — directional goal pickers; covers PLAN-04
- [ ] `src/lib/db.ts` modify (v2 schema) + `src/lib/db.test.ts` modify (milestones table test) — covers MILE-01 schema
- [ ] `src/lib/store.ts` modify + `src/lib/store.test.ts` modify — add `onboardingPhase`, goals fields, migration; covers ONBD-01, PLAN-01/02/03
- [ ] `src/app/page.test.tsx` modify — add baseline mode conditional test; covers ONBD-02

No new test infrastructure needed — Vitest, jsdom, RTL, and fake-indexeddb are all installed and configured.

---

## Sources

### Primary (HIGH confidence)
- `src/lib/db.ts` — existing Dexie schema; verified EntityTable pattern, version structure, `++id` autoincrement
- `src/lib/store.ts` — existing Zustand store; verified `onboardingComplete` boolean, persist config, pattern for adding new fields
- `src/hooks/useTodayStats.ts` — verified `useLiveQuery` + `.where('timestamp').aboveOrEqual()` + `timestamp.slice(0, 10)` grouping pattern
- `package.json` — verified all libraries at exact installed versions; confirmed no new dependencies needed
- `vitest.config.ts` — verified jsdom environment and `@` alias
- `src/lib/store.test.ts` — verified `usePreferences.setState()` reset pattern for testing Zustand store
- `.planning/phases/02-core-logging-loop/02-RESEARCH.md` — verified established patterns: `useHasMounted`, `useLiveQuery` undefined-on-first-render, `startISO` outside callback

### Secondary (MEDIUM confidence)
- [Dexie.js versioning docs](https://dexie.org/docs/Tutorial/Design#database-versioning) — schema version upgrade pattern; new version inherits all old stores; upgrade function optional when only adding tables
- [Zustand persist migrate option](https://zustand.docs.pmnd.rs/integrations/persisting-store-data#migrate) — `migrate` callback for version-to-version state transformation; verified in Zustand 5 docs

### Tertiary (LOW confidence — directional only)
- ACT/CBT harm reduction research on shame spirals and streak counters — informed MILE-01/03 design philosophy; clinical consensus but not a library/API reference

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all libraries verified from installed packages; no new dependencies
- Architecture: HIGH — all patterns derived from working Phase 1/2 code in this repository
- Dexie v2 migration: HIGH — verified from official Dexie versioning docs; additive-only migrations are the simplest case
- Zustand migration: MEDIUM — `migrate` option verified in docs but not yet exercised in this codebase
- Pitfalls: HIGH for Dexie/Zustand hydration (Phase 1/2 established); MEDIUM for milestone engine edge cases (new code pattern)

**Research date:** 2026-03-10
**Valid until:** 2026-04-10 (stable stack — no fast-moving dependencies)
