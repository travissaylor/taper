# Phase 7: Today, History, and Entry List - Research

**Researched:** 2026-03-11
**Domain:** React component refactor — shared entry card with accordion expand/edit, inline calendar entries, unit toggle
**Confidence:** HIGH

## Summary

This phase is primarily a component consolidation and UX improvement, not a new technology introduction. All required libraries (Dexie, Zustand, useLiveQuery, Tailwind) are already in place and proven in earlier phases. The core work is: extracting a shared `EntryCard` component from the existing `Timeline` and `history/[date]/page.tsx` patterns, wiring accordion expand-to-edit behavior, adding tap-to-toggle unit display on `SummaryCard`, and converting the History page from route-push to inline entry display.

The existing `history/[date]/page.tsx` already implements the exact card+expand pattern the new `EntryCard` needs — it is the direct template for the new component. The `EntryEditForm` is already feature-complete for this phase's needs (amount, time, mood/intensity fields). The `renderMoodBadge` / `renderIntensityBadge` helpers are duplicated in `Timeline.tsx` and `history/[date]/page.tsx` and must be extracted to a shared utility.

The unit toggle on `SummaryCard` requires a key architectural decision: doses are stored with their as-logged unit (`dose.unit` is either `'grams'` or `'capsules'`) and a computed `gramsEquivalent`. Displaying entries in the current preference unit requires converting at render time using `capsuleWeight` from Zustand. `useTodayStats` already returns `totalAmount` (sum of `dose.amount`) and `totalGrams` (sum of `gramsEquivalent`) — the SummaryCard can pick between them using `unit` preference. Individual entry cards need the same conversion logic.

**Primary recommendation:** Extract `EntryCard` from the existing `history/[date]/page.tsx` accordion pattern. Wire the History page's `onSelectDay` to local state instead of router. Extend `SummaryCard` with an `onToggleUnit` prop. Extract badge utilities to `src/lib/entryUtils.ts`.

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Shared entry component:**
- Bordered card style (rounded-lg, thin stone-200 border) — each entry is a distinct card, not divider-separated rows
- Self-contained component: renders entry display AND handles expand-to-edit behavior internally
- Dose entries show the unit from Zustand preferences (not as-logged unit) — all entries display consistently
- Entries sorted newest first (most recent at top)
- One entry expands at a time — tapping a new entry collapses the previously open one
- Mood badge (Rough/Okay/Good) and intensity badge (percentage) render inline on the card
- Component handles both dose and craving entry types via a `kind` prop

**Editing interaction:**
- Tap an entry card to expand it in-place, revealing an edit form below the card summary
- Edit form includes amount, unit, mood/intensity, and timestamp (all fields editable including time)
- Delete button shows inline in the expanded form
- Delete requires confirmation — inline "Delete this entry?" prompt with Cancel/Delete buttons
- Only one entry can be expanded at a time (accordion behavior)

**History inline layout:**
- Tapping a calendar day shows entries directly below the calendar grid (no route navigation)
- Calendar stays visible above the entries — tapping another day swaps the entries
- Today is pre-selected when History page loads — user sees today's entries immediately
- Date + daily total header above entries: "March 11 — 7.5g" (respects unit preference)
- /history/[date] route is removed entirely — all entry viewing happens inline
- Empty days show a simple "No entries" message below the calendar

**Today page summary:**
- SummaryCard keeps its current bordered card style (rounded-lg, stone-200 border)
- Tap-to-toggle: tapping anywhere on the total number + unit label toggles grams/capsules
- Toggle persists to Zustand preferences — consistent with Phase 6's drawer unit toggle
- Toggling the summary also updates all entry cards below (everything syncs via Zustand)
- Subtle transition animation on unit toggle (cross-fade or brief scale) to confirm the tap registered
- Time since last dose and dose count remain as secondary info below the total

### Claude's Discretion
- EntryCard component API details (prop naming, internal state management)
- Edit form layout within expanded card (field arrangement, save/cancel button placement)
- Delete confirmation UI details (inline vs small modal)
- Transition animation specifics for unit toggle
- Loading states and skeletons for History inline entries
- How to handle the consolidation of duplicated renderMoodBadge/renderIntensityBadge utilities

### Deferred Ideas (OUT OF SCOPE)

None — discussion stayed within phase scope
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| TDAY-05 | User sees daily consumption total that toggles between grams and capsules on tap | SummaryCard needs `onToggleUnit` prop + `setUnit` from Zustand; `totalAmount` vs `totalGrams` already in `useTodayStats` |
| TDAY-06 | User sees time since last dose (minutes, hours, or days as appropriate) | `formatRelativeTime` in `dateUtils.ts` already implements this; SummaryCard already displays it |
| TDAY-07 | Today page shows editable list of today's entries (doses + cravings) | Replace `Timeline` with `EntryCard` list; entries from `useTodayStats` |
| TDAY-08 | User can tap an entry to edit or delete it (inline or via detail screen) | `EntryCard` wraps `EntryEditForm` with accordion expand; delete confirmation inline |
| HIST-03 | Calendar view shows entries for selected day below the calendar (no separate route) | History page: replace `router.push` with `useState(selectedDate)`; new `useDayEntries` hook; remove `/history/[date]` route |
| HIST-04 | History entries use the same shared component as Today entries | Same `EntryCard` component used in both pages |
</phase_requirements>

---

## Standard Stack

### Core (all already installed)

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React (useState) | 19.2.3 | Accordion expand state, selected day state | Project standard |
| Zustand `usePreferences` | 5.0.11 | `unit` preference read/write for toggle | Established in Phase 6 |
| Dexie `useLiveQuery` | 4.3.0 / 4.2.0 | Reactive queries for day entries | Established pattern |
| Tailwind CSS v4 | 4.x | Styling all new components | Project standard |

### No New Dependencies

This phase requires zero new packages. All needed libraries are present.

## Architecture Patterns

### Recommended Project Structure Changes

```
src/
├── components/
│   ├── EntryCard.tsx          # NEW — shared card with accordion expand
│   └── EntryEditForm.tsx      # EXISTING — embed unchanged inside EntryCard
├── lib/
│   └── entryUtils.ts          # NEW — renderMoodBadge, renderIntensityBadge, formatDoseDisplay
├── hooks/
│   └── useDayEntries.ts       # NEW — queries doses+cravings for an arbitrary date string
├── app/
│   ├── page.tsx               # MODIFY — replace Timeline with EntryCard list, add toggle
│   └── history/
│       ├── page.tsx           # MODIFY — inline entry display, remove router.push
│       └── [date]/
│           └── page.tsx       # DELETE — route removed entirely
```

### Pattern 1: EntryCard Accordion

The existing `history/[date]/page.tsx` already implements the exact pattern: a `ul` of `li` cards, each with a tappable header that sets `editingKey` state, and an `EntryEditForm` rendered conditionally inside. The new `EntryCard` is a direct extraction of this pattern into its own component.

**Key design decision:** `EntryCard` manages its own `isExpanded` state internally only if the parent passes it an `onExpandChange` callback. More practically, a single `expandedKey` state lives in the parent list (Today page, History inline section) — the parent passes `isExpanded={expandedKey === key}` and `onExpand={() => setExpandedKey(key)}` to each card. This is the accordion pattern already in `history/[date]/page.tsx` via `editingKey`.

```typescript
// EntryCard props sketch (Claude's discretion on final API)
interface EntryCardProps {
  entry: Dose | Craving;
  kind: 'dose' | 'craving';
  isExpanded: boolean;
  onExpand: () => void;
  onCollapse: () => void;
}
```

### Pattern 2: Unit Display for Dose Entries

Doses are stored with their as-logged unit and amount. The user preference `unit` from Zustand may differ. Converting display:

```typescript
// Render a dose in the current preference unit
function formatDoseForDisplay(dose: Dose, prefUnit: Unit, capsuleWeight: number): string {
  if (prefUnit === 'grams') {
    return `${dose.gramsEquivalent.toFixed(1)}g`;
  } else {
    const caps = Math.round(dose.gramsEquivalent / capsuleWeight);
    return `${caps} caps`;
  }
}
```

This conversion must happen at render time inside `EntryCard`. The `capsuleWeight` comes from `usePreferences`.

### Pattern 3: History Inline Entry Display

Replace `router.push` in history `onSelectDay` with `useState`:

```typescript
// In history/page.tsx
const todayStr = formatDateSegment(new Date());
const [selectedDate, setSelectedDate] = useState<string>(todayStr); // pre-selected = today

// CalendarGrid gets:
onSelectDay={setSelectedDate}

// Below the calendar:
<DayEntriesSection dateStr={selectedDate} />
```

The `DayEntriesSection` (or inline JSX) uses a new `useDayEntries(dateStr)` hook (mirrors the query logic already in `history/[date]/page.tsx`).

### Pattern 4: SummaryCard Tap-to-Toggle

The existing `SummaryCard` is a pure display component. Add an `onToggleUnit` prop and make the total number + unit label a `<button>`:

```typescript
// SummaryCard additions
interface SummaryCardProps {
  // ... existing props ...
  onToggleUnit?: () => void;  // when provided, total becomes tappable
}
```

The toggle handler in `page.tsx`:
```typescript
const setUnit = usePreferences((s) => s.setUnit);
const unit = usePreferences((s) => s.unit);

function handleToggleUnit() {
  setUnit(unit === 'grams' ? 'capsules' : 'grams');
}
```

The animation (Claude's discretion) can use Tailwind's `transition-all duration-200` on the number span, or a brief `key` change to trigger the existing `animate-scale-in` keyframe already in `globals.css`.

### Pattern 5: Delete Confirmation (Inline)

The context specifies inline confirmation (not `window.confirm`). Replace the `window.confirm` in `EntryEditForm.handleDelete` with local state:

```typescript
const [confirmingDelete, setConfirmingDelete] = useState(false);

// When delete is tapped: setConfirmingDelete(true)
// Renders: "Delete this entry?" + Cancel/Delete buttons
```

### Anti-Patterns to Avoid

- **Using `window.confirm` for delete:** Context locked this to inline UI. Replace the existing `window.confirm` in `EntryEditForm`.
- **Route-push for history day selection:** The `/history/[date]` route is deleted. No `router.push` calls should remain in `history/page.tsx`.
- **Displaying `dose.amount` in `dose.unit` format:** Entries must display in the current Zustand `unit` preference, not the as-logged unit.
- **Accordion managed only inside `EntryCard`:** One-entry-at-a-time accordion requires the parent to hold `expandedKey`. Don't put this state inside each card independently.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Reactive day entries query | Custom polling or effect | `useLiveQuery` from `dexie-react-hooks` | Auto-updates on DB write; established pattern |
| Unit conversion math | Custom conversion util | Inline `gramsEquivalent / capsuleWeight` | Already used across codebase |
| Relative time formatting | Custom "X minutes ago" | `formatRelativeTime` from `@/lib/dateUtils` | Already exists and tested |
| Date string from Date | Manual string concat | `formatDateSegment` from `@/lib/dateUtils` | Already exists |

## Common Pitfalls

### Pitfall 1: `useTodayStats` Returns `totalAmount` in As-Logged Units

**What goes wrong:** `useTodayStats.totalAmount` sums `dose.amount` — if some doses are logged in capsules and some in grams, the sum is meaningless. `totalGrams` (sum of `gramsEquivalent`) is always in grams.

**How to avoid:** SummaryCard toggle must use `totalGrams` as the canonical value and convert to capsules: `Math.round(totalGrams / capsuleWeight)`. Do not display `totalAmount` for the capsules view unless all doses are in capsules (unreliable).

**Correct approach:**
```typescript
const displayTotal = unit === 'grams'
  ? stats.totalGrams.toFixed(1)
  : String(Math.round(stats.totalGrams / capsuleWeight));
```

### Pitfall 2: History Pre-Selected Today Requires `useDayEntries` to Run on Mount

**What goes wrong:** If `selectedDate` initializes to today's string, the `useDayEntries` hook must handle that date on first render. Ensure the hook doesn't skip the query when initialized.

**How to avoid:** Initialize `selectedDate` with `formatDateSegment(new Date())` (not `null` or `''`). The hook's `useLiveQuery` dependency array must include the date string.

### Pitfall 3: `CalendarGrid` Has No `selectedDate` Highlight

**What goes wrong:** After adding inline entry display, users won't know which day is selected — no visual indicator on the calendar.

**How to avoid:** Pass `selectedDate` as a prop to `CalendarGrid` and add a visual indicator (e.g., filled teal background circle) distinct from the today ring (which uses `ring-2 ring-teal-600`). Add a `selectedDay?: string` prop to `CalendarGridProps`.

### Pitfall 4: Delete Confirmation State Leaks Between Expanded Cards

**What goes wrong:** If `confirmingDelete` state lives in `EntryEditForm`, and a user opens one card, starts a delete, then opens another card, the delete confirmation may remain visible on the next card.

**How to avoid:** `confirmingDelete` state resets when `EntryEditForm` unmounts (which happens when a card collapses). This is fine — collapsing = cancel. No extra cleanup needed.

### Pitfall 5: Hydration Mismatch on Unit Display

**What goes wrong:** Zustand `persist` reads from localStorage — on server render, `unit` defaults to `'grams'`. On client mount, it may be `'capsules'`. This causes a flash or hydration error.

**How to avoid:** Use the established `useHasMounted` guard: `const displayUnit = hasMounted ? unit : 'grams'`. This pattern is already in `page.tsx` and must carry through to all components that read `unit`.

### Pitfall 6: `EntryEditForm` Uses `type="number"` — Phase 5 Convention Violated

**What goes wrong:** The existing `EntryEditForm` uses `<input type="number">` for the amount field (line 124). The project-wide convention (documented in STATE.md) is `type="text" inputMode="decimal"`.

**How to avoid:** Update the amount input in `EntryEditForm` to `type="text" inputMode="decimal"` with comma normalization when modifying the component for this phase.

### Pitfall 7: Daily Total Header in History Needs `gramsEquivalent` Sum, Not `amount` Sum

**What goes wrong:** Computing daily total for history header from `dose.amount` gives wrong value when doses mix units.

**How to avoid:** Use `gramsEquivalent` for the total: `doses.reduce((sum, d) => sum + d.gramsEquivalent, 0)`. Then format per unit preference (same as SummaryCard).

## Code Examples

### useDayEntries Hook (new, based on existing pattern)

```typescript
// src/hooks/useDayEntries.ts
// Pattern mirrors: history/[date]/page.tsx lines 104-118
import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Dose, type Craving } from '@/lib/db';

export function useDayEntries(dateStr: string) {
  const { startISO, endISO } = useMemo(() => {
    const [year, month, day] = dateStr.split('-').map(Number);
    const start = new Date(year, month - 1, day, 0, 0, 0, 0);
    const end = new Date(year, month - 1, day, 23, 59, 59, 999);
    return { startISO: start.toISOString(), endISO: end.toISOString() };
  }, [dateStr]);

  return useLiveQuery(async () => {
    const [doses, cravings] = await Promise.all([
      db.doses.where('timestamp').between(startISO, endISO, true, true).toArray(),
      db.cravings.where('timestamp').between(startISO, endISO, true, true).toArray(),
    ]);
    return { doses, cravings };
  }, [startISO, endISO]);
}
```

### entryUtils.ts (extract from Timeline.tsx and history/[date]/page.tsx)

```typescript
// src/lib/entryUtils.ts
// Consolidates renderMoodBadge and renderIntensityBadge from two files
import type { Dose, Craving } from '@/lib/db';

export function renderMoodBadge(mood: Dose['mood']): React.ReactNode { ... }
export function renderIntensityBadge(intensity: Craving['intensity']): React.ReactNode { ... }

export function formatTimeOfDay(isoTimestamp: string): string {
  // Intl.DateTimeFormat — from Timeline.tsx line 14-21
}
```

### SummaryCard toggle pattern

```typescript
// In page.tsx (Today)
const setUnit = usePreferences((s) => s.setUnit);
const unit = usePreferences((s) => s.unit);
const displayUnit = hasMounted ? unit : 'grams';

<SummaryCard
  totalGrams={stats.totalGrams}
  unit={displayUnit}
  capsuleWeight={capsuleWeight}
  doseCount={stats.doseCount}
  lastDoseTimestamp={stats.lastDoseTimestamp}
  onToggleUnit={() => setUnit(displayUnit === 'grams' ? 'capsules' : 'grams')}
/>
```

### CalendarGrid selectedDay prop addition

```typescript
// Add to CalendarGridProps
interface CalendarGridProps {
  // ...existing...
  selectedDay?: string;  // "YYYY-MM-DD" — shown with filled teal background
}

// In the day cell render:
const isSelected = selectedDay === dateStr;
// Style: isSelected ? 'bg-teal-600 text-white' : ''
// Today ring persists independently
```

## State of the Art

| Old Approach | Current Approach | Impact |
|--------------|-----------------|--------|
| Route-push to `/history/[date]` | Inline state `selectedDate` + `useDayEntries` | Eliminates page navigation; `/history/[date]` route deleted |
| `Timeline` (read-only divider list) | `EntryCard` list (tappable, expandable, editable) | Unifies Today and History entry views |
| `window.confirm` delete | Inline confirm UI | Consistent with project's no-system-dialog policy |
| `renderMoodBadge` duplicated in 2 files | `entryUtils.ts` shared utility | Single source of truth |
| SummaryCard purely display | SummaryCard tap-to-toggle with `onToggleUnit` | Satisfies TDAY-05 |

**Files to delete:**
- `src/app/history/[date]/page.tsx` — entire route removed
- `src/components/Timeline.tsx` — replaced by `EntryCard` list

## Open Questions

1. **Should `EntryCard` import `EntryEditForm` directly, or receive it as a render prop?**
   - What we know: `EntryEditForm` is used in exactly one context — inside an expanded card
   - What's unclear: whether future phases might need a different edit form in a card
   - Recommendation: Import directly (no over-engineering). Simpler, consistent with project style.

2. **Does removing `/history/[date]` break any existing navigation or back-button behavior?**
   - What we know: The route is only navigated to from `history/page.tsx` via `router.push`. No other files reference it.
   - Recommendation: Search for any other `router.push('/history/')` calls before deletion. From the codebase read, none found beyond `history/page.tsx` and `history/[date]/page.tsx` itself.

3. **History page: should month navigation reset selectedDate?**
   - What we know: User can navigate to a different month. The selected day string may no longer be in the visible month.
   - Recommendation: Do NOT reset `selectedDate` on month change — let the user explicitly tap a day. The entry list simply shows the last-selected day regardless of which month is displayed.

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Vitest 4.0.18 |
| Config file | `vitest.config.ts` |
| Quick run command | `pnpm test` |
| Full suite command | `pnpm test` |

### Phase Requirements to Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| TDAY-05 | SummaryCard toggles grams/capsules on tap | unit | `pnpm test -- --reporter=verbose src/components/SummaryCard.test.tsx` | ❌ Wave 0 |
| TDAY-06 | `formatRelativeTime` returns correct relative string | unit | `pnpm test -- src/lib/dateUtils.test.ts` | ❌ Wave 0 |
| TDAY-07 | Today page renders EntryCard list from useTodayStats | manual-only | n/a — React component render test requires browser | manual |
| TDAY-08 | Tapping entry expands edit form; delete confirmation shows | manual-only | n/a — interaction test | manual |
| HIST-03 | useDayEntries returns correct doses/cravings for date | unit | `pnpm test -- src/hooks/useDayEntries.test.ts` | ❌ Wave 0 |
| HIST-04 | EntryCard renders identically in Today and History contexts | manual-only | n/a — visual test | manual |

### Sampling Rate
- **Per task commit:** `pnpm test`
- **Per wave merge:** `pnpm test`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `src/lib/dateUtils.test.ts` — covers `formatRelativeTime` (TDAY-06)
- [ ] `src/components/SummaryCard.test.tsx` — covers tap-to-toggle rendering (TDAY-05)
- [ ] `src/hooks/useDayEntries.test.ts` — covers date-range query logic (HIST-03)

## Sources

### Primary (HIGH confidence)

All findings based on direct inspection of the existing codebase:

- `src/components/EntryEditForm.tsx` — edit form API, field set, delete pattern
- `src/components/SummaryCard.tsx` — current props, display structure
- `src/components/CalendarGrid.tsx` — `onSelectDay` prop type, cell render pattern
- `src/components/Timeline.tsx` — `renderMoodBadge`, `renderIntensityBadge` implementations
- `src/app/history/[date]/page.tsx` — accordion `editingKey` pattern, `useLiveQuery` date range query
- `src/app/history/page.tsx` — current `router.push` pattern to be replaced
- `src/app/page.tsx` — Today page structure, `useHasMounted` hydration guard usage
- `src/hooks/useTodayStats.ts` — `totalGrams` vs `totalAmount` distinction
- `src/lib/store.ts` — Zustand `unit`, `setUnit`, `capsuleWeight` fields
- `src/lib/dateUtils.ts` — `formatRelativeTime`, `startOfDay`, `formatDateSegment`
- `src/lib/db.ts` — `Dose.gramsEquivalent`, `Dose.unit`, `Craving.intensity` types
- `vitest.config.ts` — test setup, `jsdom` environment
- `.planning/STATE.md` — `type="text" inputMode="decimal"` convention, `pnpm` requirement

### Secondary (MEDIUM confidence)
- None needed — all research from direct code inspection.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all libraries already in use, versions confirmed from `package.json`
- Architecture: HIGH — patterns directly sourced from existing working code
- Pitfalls: HIGH — identified from direct code inspection (unit mismatch, hydration guard, type="number" violation)

**Research date:** 2026-03-11
**Valid until:** Until Phase 8 begins (stable, no fast-moving dependencies)
