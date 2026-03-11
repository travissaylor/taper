# Architecture Research

**Domain:** Mobile-first PWA — kratom taper tracker (v1.1 refactor integration)
**Researched:** 2026-03-10
**Confidence:** HIGH (based on direct codebase inspection of all relevant source files)

---

## Existing Architecture (v1.0 Baseline)

### System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     Next.js App Router (Pages)                   │
│                                                                  │
│  ┌──────────┐  ┌──────────────┐  ┌──────────┐  ┌────────────┐   │
│  │  /        │  │  /history    │  │ /progress│  │ /settings  │   │
│  │  Today    │  │  +[date]     │  │          │  │            │   │
│  └────┬─────┘  └────┬─────────┘  └────┬─────┘  └────┬───────┘   │
│       │              │                  │              │          │
├───────┴──────────────┴──────────────────┴──────────────┴─────────┤
│                     Client Components                             │
│                                                                  │
│  ┌────────────┐  ┌────────────┐  ┌─────────────┐  ┌──────────┐  │
│  │ DoseModal  │  │ Timeline   │  │ CalendarGrid │  │ TabBar   │  │
│  │ (full-screen│  │ (read-only)│  │ (month nav)  │  │ (nav)    │  │
│  │  overlay)  │  │            │  │              │  │          │  │
│  └────────────┘  └────────────┘  └─────────────┘  └──────────┘  │
│                                                                  │
│  ┌─────────────┐  ┌────────────┐  ┌────────────┐                 │
│  │EntryEditForm│  │MilestoneCard│  │InsightCard │                 │
│  │ (inline edit│  │ (display)  │  │ (display)  │                 │
│  └─────────────┘  └────────────┘  └────────────┘                 │
├──────────────────────────────────────────────────────────────────┤
│                     Data Layer                                    │
│                                                                  │
│  ┌───────────────────────────────┐  ┌──────────────────────────┐  │
│  │  Dexie v2 (IndexedDB)         │  │  Zustand v2 + localStorage│  │
│  │  doses, cravings,             │  │  unit, capsuleWeight,     │  │
│  │  settings, milestones         │  │  onboardingPhase, goals,  │  │
│  │                               │  │  weeklyReductionTarget    │  │
│  └───────────────────────────────┘  └──────────────────────────┘  │
└──────────────────────────────────────────────────────────────────┘
```

### Existing Component Inventory

| Component | Status in v1.1 | Notes |
|-----------|---------------|-------|
| `DoseModal` | DELETE — replaced by `DoseDrawer` | Full-screen `fixed inset-0` overlay |
| `Numpad` | DELETE | Custom 4x3 numpad grid |
| `MilestoneCard` | DELETE | Milestones feature removed |
| `BaselineBanner` | DELETE | Baseline gate removed |
| `Timeline` | DELETE — replaced by `EntryList` | Read-only, Today page only |
| `CalendarGrid` | KEEP unchanged | Month view, marks days with entries |
| `EntryEditForm` | MODIFY — add `GradientSlider` | Inline edit/delete, both pages |
| `TabBar` | MODIFY — icons only | Remove text labels |
| `SummaryCard` | MODIFY — add "days until done" | Keep existing teal design |
| `OnboardingFlow` | MODIFY — remove baseline phase | Simplify to 2-step |
| `OnboardingGate` | MODIFY — remove baseline special-case | |
| `InsightCard` | KEEP | |
| `ConsumptionChart` | KEEP + minor extend | Accept plan projection data |
| `TaperPlanCard` | KEEP or adapt | Already exists, review overlap |

### Existing Data Model

```
Dexie DB (TaperDB, version 2):
  doses:      { id, amount, unit, gramsEquivalent, timestamp, mood? }
              mood: 'rough' | 'okay' | 'good'   (enum — keep as-is)
  cravings:   { id, intensity?: 1|2|3|4|5, timestamp }
  settings:   { key, value }   (unused — preferences in Zustand)
  milestones: { id (slug), earnedAt, label, description }  — DROPPING in v3

Zustand (taper-preferences, version 2, localStorage):
  unit, capsuleWeight, onboardingPhase,
  dailyAmountGoalGrams, dailyDoseCountGoal, firstDoseHourGoal,
  weeklyReductionTargetGrams
```

---

## v1.1 Integration Points

### 1. Drawer Component Pattern

**What changes:** `DoseModal` (full-screen `fixed inset-0`) becomes a bottom drawer (`fixed bottom-0`). Craving logging (currently an immediate DB write with no UI form) is promoted to a `CravingDrawer` with an intensity slider.

**Integration with Next.js App Router:**
App Router has no special drawer API. Drawers are standard client components rendered conditionally inside `'use client'` pages. No layout-level state is needed — Today and History each manage their own drawer open/close state locally via `useState`. This avoids cross-page state leaking through the layout.

**Drawer shell structure:**
```
// Backdrop (z-40) — separate DOM node so tap-to-dismiss works independently
<div className="fixed inset-0 z-40 bg-black/30" onClick={onClose} />

// Drawer panel (z-50)
<div className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-2xl
                max-h-[85vh] overflow-y-auto animate-slide-up"
     style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
  {/* content */}
</div>
```

The existing `animate-slide-up` keyframe in `globals.css` already handles the enter animation (`translateY(100%) → translateY(0)`). No new CSS needed for the base animation.

**Key difference from DoseModal:** DoseModal uses `fixed inset-0` (full screen). The drawer uses `fixed bottom-0` + partial height + separate backdrop element. The existing animation class reuses unchanged.

---

### 2. Device Keyboard Input (Replacing Custom Numpad)

**What changes:** Delete `Numpad.tsx` and `numpadUtils.ts`. Replace with `<input type="text" inputMode="decimal">` in `DoseDrawer`.

**Recommended input approach:**
```tsx
<input
  type="text"
  inputMode="decimal"
  pattern="[0-9]*\.?[0-9]*"
  autoFocus
  value={input}
  onChange={(e) => setInput(e.target.value)}
  className="text-5xl font-bold text-center w-full border-none outline-none"
/>
```

- `inputMode="decimal"` triggers the numeric keyboard with decimal point on iOS and Android
- `type="number"` is avoided: it adds spinner arrows, has inconsistent decimal handling across browsers, and disables `e.target.value` string access
- Validation is unchanged: `parseFloat(input)`, reject NaN and <= 0
- `autoFocus` on drawer open triggers keyboard immediately — critical for "< 10 seconds" logging goal

**iOS Safari autoFocus caveat:** `autoFocus` on a dynamically-mounted element inside a `fixed` container requires the element to be visible before the browser will focus it. Use `useEffect` with `ref.current?.focus()` after a `requestAnimationFrame` call once the drawer mounts.

```tsx
const inputRef = useRef<HTMLInputElement>(null);
useEffect(() => {
  requestAnimationFrame(() => inputRef.current?.focus());
}, []);
```

**Files affected:**
- DELETE: `src/components/Numpad.tsx`, `src/lib/numpadUtils.ts`, `src/lib/numpadUtils.test.ts`
- NEW: `src/components/DoseDrawer.tsx` (replaces DoseModal)
- NEW: `src/components/CravingDrawer.tsx`
- `EntryEditForm.tsx` already uses `<input type="number">` for amount editing — no change needed there

---

### 3. Taper Plan Data Model Changes

**Current state:** The taper plan is not persisted as a first-class object. Only `weeklyReductionTargetGrams` (a scalar) is stored in Zustand. There is no `startDate` or `startGrams`, so projecting future targets ("where should I be in week 4?") is impossible with the current model.

**v1.1 requirement:** Plan set upfront at onboarding (no baseline gate). Need start date and starting dose to project week-by-week targets for the "actual vs plan" chart.

**New Zustand fields (store version 3):**
```typescript
taperStartDate: string | null;      // "YYYY-MM-DD" — set when plan is created
taperStartGrams: number | null;     // daily gram target at plan start
weeklyReductionPct: number;         // default 0.10 (10%)
```

Keep `weeklyReductionTargetGrams` for backward compatibility with existing data. Add the three new fields with null defaults.

**`OnboardingPhase` type simplification:**
```typescript
export type OnboardingPhase =
  | 'unit_setup'   // Step 1: pick unit + optionally capsule weight
  | 'goal_setup'   // Step 2: set starting dose + reduction percentage
  | 'complete';
// Remove: 'baseline', 'taper_plan'
```

**Zustand migration (version 2 → 3):**
```typescript
migrate: (persistedState: unknown, version: number) => {
  const s = persistedState as Record<string, unknown>;
  if (version < 3) {
    s.taperStartDate = null;
    s.taperStartGrams = s.dailyAmountGoalGrams ?? null;
    s.weeklyReductionPct = 0.10;
    // Remap any 'baseline' or 'taper_plan' phases to 'complete'
    if (s.onboardingPhase === 'baseline' || s.onboardingPhase === 'taper_plan') {
      s.onboardingPhase = 'complete';
    }
  }
  return s as unknown as PreferencesState;
}
```

**`taperCalc.ts` extension:** Add `projectDailyTarget()` as a pure function:
```typescript
export function projectDailyTarget(
  startGrams: number,
  startDate: string,    // "YYYY-MM-DD"
  reductionPct: number, // 0.10 = 10%
  targetDate: string    // "YYYY-MM-DD"
): number
```

This is pure — no DB/store access. Compute the number of completed weeks between `startDate` and `targetDate`, then apply compound reduction. Used by `TaperPlanChart`.

---

### 4. Shared Entry Component (Today + History)

**Current state:** Two separate entry display implementations exist:
- `Timeline` (Today page) — read-only, no edit, renders doses + cravings in reverse chronological order
- `/history/[date]/page.tsx` — its own inline entry list with `EntryEditForm` expansion, edit and delete

Both render the same logical data (dose and craving entries for a day) with different capabilities.

**v1.1 requirement:** Entries shown below calendar on `/history` (no navigation to sub-route). Today also shows entries. Both use the same component.

**Recommended: extract `EntryList` component**
```typescript
// src/components/EntryList.tsx
interface EntryListProps {
  doses: Dose[];
  cravings: Craving[];
  editable?: boolean;   // default false
}
```

`EntryList` handles: display (read-only when `editable` is false), edit expansion via `EntryEditForm` (when `editable` is true), empty state, time formatting.

`Timeline.tsx` is deleted. `EntryList` with `editable={false}` covers the Today read-only view. `EntryList` with `editable={true}` covers the History inline view.

**Data flow:** Dexie's `useLiveQuery` ensures live updates. When `EntryEditForm` saves a change via `db.doses.update()`, the `useLiveQuery` subscriptions in `useTodayStats` and the History page's query both fire automatically. No manual refresh or prop drilling of update callbacks is needed.

**History page route change:** The `/history/[date]` sub-route is no longer the primary path for viewing day entries. However, keep the route (render `EntryList` there too) to avoid broken deep links. The main change is that `/history/page.tsx` now renders `EntryList` below the calendar for the selected day:
```tsx
const [selectedDate, setSelectedDate] = useState<string | null>(null);
// CalendarGrid onSelectDay sets selectedDate instead of navigating
// EntryList renders below CalendarGrid when selectedDate is set
```

---

### 5. Removing Milestones (DB Migration + Component Cleanup)

**Files to delete:**
```
src/components/MilestoneCard.tsx
src/hooks/useMilestones.ts
src/lib/milestoneEngine.ts
src/lib/milestoneEngine.test.ts
```

**DB migration — Dexie version 3:**
```typescript
db.version(3).stores({
  doses: '++id, timestamp, unit',
  cravings: '++id, timestamp',
  settings: 'key',
  milestones: null,  // null = drop table
});
```
Passing `null` in `.stores()` drops the table. Existing milestone rows are deleted automatically on upgrade. This is safe — no user-visible data is lost (milestones are derived/computed badges, not user-entered data).

**Call sites to clean up (remove `evaluateMilestones()`):**
- `src/components/DoseModal.tsx` (deleted anyway, but its replacement `DoseDrawer` must not include this call)
- `src/app/page.tsx` — `handleLogCraving()` calls `evaluateMilestones()` after `db.cravings.add()`

**`settings/page.tsx` cleanup:** Remove `await db.milestones.clear()` from `handleClear()`.

**Ripple check:** `milestoneEngine.ts` calls `usePreferences.getState()` (non-hook Zustand access pattern). No other files use this specific pattern for milestones. Safe to delete in full.

---

### 6. Gradient Slider Component

**What changes:** The three-button mood toggle (`Rough / Okay / Good`) and the 5-button craving intensity picker are replaced by continuous gradient sliders.

**Mood slider (dose entry):** Gradient runs red → yellow → green (maps to `rough → okay → good`). The `mood` field in the DB stays as `'rough' | 'okay' | 'good'` — no DB migration needed. The slider position is local component state (float 0–1) and is discretized to the enum only on save:
```
0.0 – 0.33 → 'rough'
0.33 – 0.67 → 'okay'
0.67 – 1.0 → 'good'
```
When editing an existing dose, initialize slider position from the stored enum (rough → 0.17, okay → 0.5, good → 0.83).

**Craving intensity slider:** Same visual component, different color map. Maps 0–1 to 1–5 integer on save: `Math.round(value * 4) + 1`.

**`GradientSlider` component design:**
```tsx
// src/components/GradientSlider.tsx
interface GradientSliderProps {
  value: number;           // 0–1 normalized
  onChange: (v: number) => void;
  gradient: string;        // CSS linear-gradient string
  label?: string;
}
```

**CSS implementation:** Use `<input type="range">` (controlled). The gradient background is applied to the WebKit track pseudo-element. This must go in `globals.css` since Tailwind 4 has no track pseudo-element utility:
```css
.gradient-slider::-webkit-slider-runnable-track {
  height: 8px;
  border-radius: 9999px;
  /* gradient injected via inline style on the element */
}
.gradient-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 24px;
  height: 24px;
  border-radius: 9999px;
  background: white;
  border: 2px solid #0d9488;
  margin-top: -8px;
  cursor: pointer;
}
```

For the gradient, pass it as an inline style on the track via a CSS custom property or use a `style` prop on a wrapper element. The simplest approach: wrap in a `<div>` with `style={{ background: gradient }}` and position the range input over it.

---

## Recommended Project Structure (v1.1 delta from v1.0)

```
src/
├── app/
│   ├── layout.tsx                  # MODIFY — remove BaselineBanner imports
│   ├── page.tsx                    # MODIFY — DoseDrawer, CravingDrawer, EntryList
│   ├── history/
│   │   ├── page.tsx                # MODIFY — inline EntryList below calendar
│   │   └── [date]/page.tsx         # KEEP — render EntryList (no longer primary path)
│   ├── progress/page.tsx           # MODIFY — add TaperPlanChart section
│   └── settings/page.tsx           # MODIFY — remove milestone clear
│
├── components/
│   ├── DoseDrawer.tsx              # NEW — replaces DoseModal
│   ├── CravingDrawer.tsx           # NEW — replaces immediate craving write
│   ├── GradientSlider.tsx          # NEW — reusable slider (mood + intensity)
│   ├── EntryList.tsx               # NEW — shared Today + History entry display
│   ├── TaperPlanChart.tsx          # NEW — actual vs plan line chart
│   ├── TabBar.tsx                  # MODIFY — icons only
│   ├── EntryEditForm.tsx           # MODIFY — use GradientSlider for mood/intensity
│   ├── SummaryCard.tsx             # MODIFY — add "days until done" stat
│   ├── OnboardingFlow.tsx          # MODIFY — remove baseline phase
│   ├── OnboardingGate.tsx          # MODIFY — remove baseline special-case
│   ├── CalendarGrid.tsx            # KEEP
│   ├── ConsumptionChart.tsx        # KEEP (minor: add plan line option)
│   ├── DoseDelayChart.tsx          # KEEP
│   ├── ResistanceCard.tsx          # KEEP
│   ├── InsightCard.tsx             # KEEP
│   ├── TaperPlanCard.tsx           # KEEP or consolidate with TaperPlanChart
│   ├── AppInit.tsx                 # KEEP
│   ├── ErrorBoundary.tsx           # KEEP
│   ├── AnimatedCheckmark.tsx       # KEEP
│   │
│   │   # DELETE:
│   ├── [Numpad.tsx]                # DELETE
│   ├── [MilestoneCard.tsx]         # DELETE
│   ├── [BaselineBanner.tsx]        # DELETE
│   ├── [Timeline.tsx]              # DELETE (replaced by EntryList)
│   └── [GoalSetupCard.tsx]         # REVIEW — may be reused in simplified onboarding
│
├── hooks/
│   ├── useTodayStats.ts            # KEEP — returns doses + cravings arrays
│   ├── useMonthEntries.ts          # KEEP
│   ├── useProgressData.ts          # KEEP + extend for plan projection
│   ├── useHasMounted.ts            # KEEP
│   ├── useFirstDoseDelay.ts        # KEEP
│   ├── useCravingResistance.ts     # KEEP
│   │
│   │   # DELETE:
│   ├── [useMilestones.ts]          # DELETE
│   └── [useBaselineStats.ts]       # DELETE
│
└── lib/
    ├── db.ts                       # MODIFY — Dexie v3: drop milestones table
    ├── store.ts                    # MODIFY — Zustand v3: add plan fields, simplify OnboardingPhase
    ├── taperCalc.ts                # MODIFY — add projectDailyTarget()
    ├── dateUtils.ts                # KEEP
    ├── insightEngine.ts            # KEEP
    ├── seed.ts                     # KEEP
    │
    │   # DELETE:
    ├── [milestoneEngine.ts]        # DELETE
    └── [numpadUtils.ts]            # DELETE
```

---

## Architectural Patterns

### Pattern 1: Bottom Drawer as Locally-Owned Controlled Component

**What:** Bottom drawer with backdrop rendered conditionally by each page. State owned by the page via `useState`. Backdrop and drawer panel are sibling DOM nodes so tap-to-dismiss works without drawer needing to know about it.

**When to use:** Any multi-field input that needs to slide over existing content without losing page context.

**Trade-offs:** State is non-URL (can't deep-link to open drawer). Acceptable here since drawers are transient input surfaces, not navigational destinations.

**Example:**
```tsx
// In Today page (app/page.tsx)
const [showDoseDrawer, setShowDoseDrawer] = useState(false);

return (
  <>
    <button onClick={() => setShowDoseDrawer(true)}>Log Dose</button>

    {showDoseDrawer && (
      <>
        <div
          className="fixed inset-0 z-40 bg-black/30"
          onClick={() => setShowDoseDrawer(false)}
        />
        <DoseDrawer onClose={() => setShowDoseDrawer(false)} />
      </>
    )}
  </>
);
```

### Pattern 2: Dexie useLiveQuery for Reactive Data

**What:** All read operations use `useLiveQuery` from `dexie-react-hooks`. Components re-render automatically when Dexie table data changes. Write operations via `db.[table].add/update/delete` trigger reactive re-renders in all components that subscribe to the same table — no manual cache invalidation.

**When to use:** All time-series reads (doses, cravings for a day/range). Do not use for preferences — those live in Zustand.

**Key constraint:** `useLiveQuery` returns `undefined` on first render (before the query resolves). All components using it must handle the undefined/loading state.

### Pattern 3: Zustand for Preferences, Dexie for Entries

**What:** Two-tier storage separation that already exists and must be preserved.

**When to use:** Preferences (unit, capsuleWeight, taper plan config, onboarding state) → Zustand + localStorage. Time-series entries (doses, cravings) → Dexie + IndexedDB.

**SSR guard:** Zustand `persist` reads from localStorage (unavailable during SSR). Always use `useHasMounted()` before rendering persisted Zustand values. The existing pattern in every page component is correct — do not remove these guards.

---

## Data Flow

### Dose Logging Flow (v1.1)

```
User taps "Log Dose"
    ↓
Today page: setShowDoseDrawer(true)
    ↓
DoseDrawer mounts → useEffect: requestAnimationFrame → input.focus()
→ device keyboard appears
    ↓
User types amount, adjusts mood gradient slider (local state: float 0–1)
    ↓
handleConfirm():
  mood = discretize(sliderValue)  // float → 'rough'|'okay'|'good'
  db.doses.add({ amount, unit, gramsEquivalent, timestamp, mood })
    ↓
Dexie write triggers useLiveQuery in:
  - useTodayStats (Today page) → SummaryCard + EntryList re-render
  - useProgressData (Progress page, if mounted)
    ↓
DoseDrawer: success animation → setTimeout → onClose()
```

### History Entry Edit Flow (v1.1)

```
History page renders CalendarGrid
    ↓
User taps a day cell
→ setSelectedDate(dateStr)  [no router.push — stays on /history]
    ↓
EntryList renders below calendar for selectedDate
  useLiveQuery bounded to [startISO, endISO] for that date
    ↓
User taps an entry row
→ setEditingKey(key) — EntryEditForm expands inline
    ↓
User adjusts values (amount, time, mood slider)
→ handleSave(): db.doses.update(id, { amount, gramsEquivalent, timestamp, mood })
    ↓
useLiveQuery in EntryList re-fires automatically → list updates
```

### Taper Plan Setup + Projection Flow (v1.1)

```
Onboarding: unit_setup → goal_setup
  goal_setup: user enters starting daily dose + optional reduction %
    ↓
  usePreferences.setState({
    taperStartDate: todayISO,
    taperStartGrams: userInput,
    weeklyReductionPct: 0.10,
    weeklyReductionTargetGrams: userInput * 0.10,
    onboardingPhase: 'complete'
  })

Progress page: TaperPlanChart component
    ↓
  reads taperStartDate, taperStartGrams, weeklyReductionPct from Zustand
  for each week: projectDailyTarget(startGrams, startDate, pct, weekDate)
  reads actual dailyGrams from useProgressData()
  renders dual-line chart (teal = actual, stone = plan target)
```

---

## Component Dependency Map (Build Order)

```
Level 0 — no dependencies, build first:
  GradientSlider.tsx     pure presentational, no DB/store deps
  TabBar.tsx (modify)    icons-only change, no logic

Level 1 — depends on Level 0 or stable existing components:
  DoseDrawer.tsx         uses GradientSlider + db + store (replaces DoseModal)
  CravingDrawer.tsx      uses GradientSlider + db

Level 2 — schema + store changes (no component deps):
  db.ts (Dexie v3)       drop milestones table — do before deleting milestoneEngine
  store.ts (Zustand v3)  add taperStartDate/taperStartGrams fields
  taperCalc.ts           add projectDailyTarget() pure function

Level 3 — depends on Level 2:
  EntryList.tsx          uses EntryEditForm (existing) + GradientSlider + db
  TaperPlanChart.tsx     uses taperCalc + useProgressData

Level 4 — page integration:
  app/page.tsx           wire DoseDrawer, CravingDrawer, EntryList
  app/history/page.tsx   add inline EntryList below calendar
  app/progress/page.tsx  add TaperPlanChart section
  OnboardingFlow.tsx     simplify to 2-step (unit + goal)

Level 5 — cleanup (delete after Level 4 verified):
  Delete Numpad.tsx, numpadUtils.ts
  Delete milestoneEngine.ts, milestoneEngine.test.ts
  Delete MilestoneCard.tsx, BaselineBanner.tsx, Timeline.tsx
  Delete useMilestones.ts, useBaselineStats.ts
```

**Why this order matters:**
- Dexie v3 migration (Level 2) must happen before deleting `milestoneEngine.ts` to avoid the deleted `milestones` table causing errors in `evaluateMilestones()` if it's called during the migration window
- `EntryList` (Level 3) depends on `EntryEditForm` which already exists, but `EntryEditForm` gets updated to use `GradientSlider` — coordinate these in the same PR
- Page integration (Level 4) happens after both new components and data model changes are in place

---

## Integration Points

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| DoseDrawer ↔ Today page | Props: `onClose` callback | Today owns show/hide state via `useState` |
| CravingDrawer ↔ Today page | Props: `onClose` callback | Same drawer pattern |
| EntryList ↔ History page | Props: `doses`, `cravings`, `editable` | History passes data from useLiveQuery |
| EntryList ↔ Today page | Props: from `useTodayStats()` | Same component, read-only mode |
| TaperPlanChart ↔ Progress page | Reads Zustand + `useProgressData()` directly | No extra props needed |
| GradientSlider ↔ DoseDrawer | Props: `value`, `onChange`, `gradient` | Pure controlled component |
| GradientSlider ↔ EntryEditForm | Same interface | For editing existing mood/intensity |
| taperCalc ↔ TaperPlanChart | Direct pure function import | No side effects |

### Dexie Version Chain

| Version | Change | Migration |
|---------|--------|-----------|
| v1 | Initial schema: doses, cravings, settings | — |
| v2 | Add milestones table | Auto (new table) |
| v3 (new) | Drop milestones table | `milestones: null` in `.stores()` |

### Zustand Version Chain

| Version | Change | Migration |
|---------|--------|-----------|
| v1 | `onboardingComplete` boolean | — |
| v2 | `onboardingPhase` enum | `onboardingComplete` → `onboardingPhase` |
| v3 (new) | Add `taperStartDate`, `taperStartGrams`, `weeklyReductionPct`; remove 'baseline', 'taper_plan' phases | Set new fields to null; remap baseline/taper_plan phases to 'complete' |

---

## Anti-Patterns

### Anti-Pattern 1: Drawer State in layout.tsx

**What people do:** Lift drawer open/close state to `src/app/layout.tsx` so any page can trigger it globally.

**Why it's wrong:** In this app, only Today and History use the drawers. Lifting to layout creates a global modal context that couples all pages to the layout and adds complexity with no benefit.

**Do this instead:** Each page manages its own drawer state locally with `useState`. Both pages use identical `DoseDrawer`/`CravingDrawer` components via the same props interface.

### Anti-Pattern 2: Keeping evaluateMilestones() After Milestone Removal

**What people do:** Leave `evaluateMilestones()` in dose/craving write paths "just in case."

**Why it's wrong:** After Dexie v3 drops the `milestones` table, calling `db.milestones.put()` inside `evaluateMilestones()` throws a runtime error. Even before the migration, it's dead code adding unnecessary async overhead to every save.

**Do this instead:** Remove `evaluateMilestones()` from `DoseDrawer.tsx` and the Today page's craving handler in the same commit that removes `milestoneEngine.ts`. The DB migration (Dexie v3) and the code deletion belong in the same PR.

### Anti-Pattern 3: Storing Taper Plan Without a Start Date

**What people do:** Store only `weeklyReductionTargetGrams` (a scalar) and recompute derived values from current stats when needed.

**Why it's wrong:** Without `taperStartDate` and `taperStartGrams`, you cannot project where the user should be on any future date. The "actual vs plan" chart on the Progress page is impossible without this anchor.

**Do this instead:** Store `taperStartDate` and `taperStartGrams` as first-class fields in Zustand when the plan is initially set. `projectDailyTarget()` is then a pure function of those stored values — no async queries needed.

### Anti-Pattern 4: Migrating mood from Enum to Float in DB

**What people do:** Change the `mood` DB field from `'rough' | 'okay' | 'good'` to a 0–1 float to match the gradient slider's internal value.

**Why it's wrong:** Requires rewriting all existing dose rows (a Dexie data migration, not just a schema change). Complicates display logic in `EntryList` and `EntryEditForm`. Adds no user-facing value since the three categories are the meaningful display unit.

**Do this instead:** Keep the enum in the DB. The slider stores its position as local component state (float 0–1) and discretizes to the enum only on save. When editing an existing entry, map the enum back to a slider position for initialization (rough → 0.17, okay → 0.5, good → 0.83).

### Anti-Pattern 5: Navigating to /history/[date] for Day Entry Display

**What people do:** Keep the `/history/[date]` route as the primary way to view a day's entries, requiring a full page navigation from the calendar.

**Why it's wrong:** v1.1 requirement is "entries shown below calendar for selected day" — inline expansion is the design intent. Full-page navigation loses calendar context and feels heavy for a quick check.

**Do this instead:** History page holds `selectedDate` in local state. Tapping a calendar cell sets `selectedDate`; `EntryList` renders below the calendar. The `/history/[date]` route still exists (keeps deep links working) but renders the same `EntryList` component in a standalone view.

---

## Scaling Considerations

Single-user local-only PWA. "Scaling" means data volume per user over time, not concurrent users.

| Data Volume | Concern | Approach |
|-------------|---------|----------|
| < 1 year (~1,800 doses) | None — IndexedDB handles trivially | No optimization needed |
| 1-3 years (~5,000 doses) | Progress page `useProgressData(14)` already bounds to 14 days — no issue | Already correct |
| Calendar queries | Bounded to month via `useMonthEntries` | Already correct |
| v1.1 risk: `projectDailyTarget()` | Pure computation, no DB query — trivial | No concern |

The only data-volume concern in v1.0 was `milestoneEngine.ts` calling `db.doses.toArray()` (full table scan on every dose write). This is resolved by deleting the milestone feature.

---

## Sources

- Direct codebase inspection (2026-03-10):
  - `src/lib/db.ts` — Dexie schema v1/v2
  - `src/lib/store.ts` — Zustand store v2 with OnboardingPhase type
  - `src/components/DoseModal.tsx` — current full-screen overlay
  - `src/components/Numpad.tsx` — custom numpad to be deleted
  - `src/components/Timeline.tsx` — read-only entry list to be replaced
  - `src/components/EntryEditForm.tsx` — inline edit form (keep + modify)
  - `src/app/page.tsx` — Today page structure
  - `src/app/history/page.tsx` and `src/app/history/[date]/page.tsx`
  - `src/app/progress/page.tsx`
  - `src/app/globals.css` — existing animations
  - `src/lib/milestoneEngine.ts` — to be deleted
  - `src/lib/taperCalc.ts` — to be extended
- Dexie 4 docs: `null` in `.stores()` drops a table — standard migration pattern
- MDN: `inputMode="decimal"` for mobile numeric keyboard
- React 19: controlled `input[type=range]` pattern unchanged

---
*Architecture research for: Taper v1.1 refactor integration points*
*Researched: 2026-03-10*
