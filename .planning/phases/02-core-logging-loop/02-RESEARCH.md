# Phase 2: Core Logging Loop - Research

**Researched:** 2026-03-10
**Domain:** React/Next.js 16 App Router, Dexie 4 reactive queries, mobile PWA UX patterns
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Dose entry flow**
- Full-screen modal with custom numpad overlay — opens from "Log Dose" button on Today screen
- Numpad layout: digits 0-9, decimal point, backspace — large touch targets for mobile
- Amount display at top shows current input with unit label
- Unit toggle (grams/capsules) on the numpad screen — remembers last used unit from Zustand preferences
- Always starts empty — no pre-fill of last dose amount (prevents accidental duplicates)
- Optional mood tag (rough/okay/good) as three small buttons below unit toggle, before Confirm — visible but never required
- "Resisting? Log as craving instead →" text link at bottom of modal — pivots to craving flow
- Dose time auto-fills to now (editable via time picker on the numpad screen)

**Dose confirmation**
- Brief green checkmark toast ("Logged 4.5g") for ~1.5 seconds after Confirm
- Modal auto-closes back to Today screen — fastest path back
- Today screen updates immediately with new entry in timeline

**Today screen layout**
- Summary card at top: today's running total, dose count, time since last dose
- Pre-baseline state: show "4.5g / --" with placeholder hint like "Set a goal after your first week" (target appears after Phase 3)
- Two prominent action buttons below summary: "Log Dose" and "Log Craving"
- Interleaved timeline below buttons: all doses and cravings in chronological order, visually distinct (● for doses, ○ for cravings)
- Today screen is the app's home/default screen (root route)

**Navigation**
- Fixed bottom tab bar with 3 tabs: Today (home), History, Settings
- Standard mobile PWA pattern — always accessible from any screen
- Settings page already exists from Phase 1; integrate into tab bar

**Craving logging**
- Tapping "Log Craving" immediately saves the craving (true one-tap logging)
- After save, toast-style card slides up from bottom with intensity prompt: "How strong? [1] [2] [3] [4] [5]"
- Auto-dismisses after 3 seconds if no selection — craving is already saved either way
- Craving entries in timeline use "Craving resisted" label with calm green accent — subtle positive framing, not celebratory
- Cravings accessible from dose modal via "log as craving instead" link

**History view**
- Calendar view: monthly calendar grid with dots on days that have entries
- Dots only — no color coding by consumption amount (avoids shame/judgment for high-dose days)
- Tapping a day navigates to full-screen day detail page
- Day detail shows: date header with daily total, chronological list of doses and cravings
- Previous/next day navigation buttons on day detail page
- Back button returns to calendar view

**Entry editing**
- Tap any entry on the day detail page to open edit mode
- Edit fields: amount, time, mood (for doses); intensity (for cravings)
- Save and Delete buttons in edit view
- Delete requires confirmation to prevent accidents

### Claude's Discretion
- Exact toast animation and timing details
- Numpad button sizing and spacing
- Calendar component implementation approach
- Loading skeleton designs for async data
- Empty state messaging for days with no entries
- Exact edit form layout and field styling
- Time picker component choice

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| DOSE-01 | User can log a dose with amount via numpad-style entry in under 10 seconds | Custom numpad with large touch targets; full-screen modal eliminates navigation cost; auto-close on confirm |
| DOSE-02 | Dose unit (grams/capsules) remembered from last entry | `usePreferences` Zustand store already has `unit` field — read on modal open, persist on change |
| DOSE-03 | Dose time auto-fills to now but is editable | `new Date().toISOString()` as default; `<input type="time">` or minimal custom picker for edits |
| DOSE-04 | User can optionally add a one-tap mood tag (rough/okay/good) to a dose | Three toggle buttons; never required; stored as `mood` field in existing Dose interface |
| DOSE-05 | User sees visual confirmation after logging a dose | Toast overlay with green checkmark, 1.5s auto-dismiss; triggered after `db.doses.add()` resolves |
| DOSE-06 | User can edit a previously logged dose | Tap entry in day detail → edit form with `db.doses.update(id, changes)` |
| DOSE-07 | User can delete a previously logged dose | Delete button in edit view → confirmation → `db.doses.delete(id)` |
| CRAV-01 | User can log a craving with one tap | `db.cravings.add({timestamp})` fires immediately on button press; no confirmation required |
| CRAV-02 | User can optionally rate craving intensity (1-5) | Intensity prompt in slide-up card post-save; `db.cravings.update(id, {intensity})` |
| CRAV-03 | Craving logs tracked separately from dose logs | Already separated in Dexie schema — `doses` and `cravings` are distinct tables |
| TDAY-01 | User sees doses taken today vs daily target on a single screen | `useLiveQuery` with `.where('timestamp').aboveOrEqual(startOfToday)` — target placeholder shown pre-Phase 3 |
| TDAY-02 | User sees running total (grams or capsules) for today | Sum `gramsEquivalent` or `amount` from today's doses query |
| TDAY-03 | User sees time since last dose | Most recent dose timestamp → relative time string, updated on a 1-minute interval |
| TDAY-04 | User can access dose log and craving log from today screen | "Log Dose" and "Log Craving" action buttons on Today screen |
| HIST-01 | User can view chronological log of all doses and cravings | `/history` calendar view + `/history/[date]` day detail; `useLiveQuery` all entries ordered by timestamp |
| HIST-02 | User can edit or delete any historical entry | Tap entry in `/history/[date]` → edit/delete flow |
</phase_requirements>

---

## Summary

Phase 2 implements every user-facing feature that makes Taper functional: dose entry, craving logging, the Today screen, history with calendar, and entry editing. All decisions are already locked from CONTEXT.md — no architectural choices remain open. The stack is entirely consistent with Phase 1 (Next.js 16, Dexie 4, dexie-react-hooks, Zustand 5, Tailwind 4, Vitest + RTL).

The core technical insight is that **modal state lives in React (`useState`) not in the URL** for this phase. Parallel/intercepting routes add complexity that is unnecessary for a single-user PWA where the dose entry modal is purely ephemeral. A `'use client'` component at the layout level holds `isModalOpen` state and renders the full-screen overlay with `position: fixed`. This is the fastest path to the 10-second logging goal.

The Today screen and History calendar both rely on `useLiveQuery` with ISO timestamp range queries via `db.doses.where('timestamp').between(start, end)`. Because ISO 8601 strings sort lexicographically correctly, this works without Date object coercion. The existing `db.test.ts` already demonstrates the `aboveOrEqual` timestamp query pattern that serves as the template for all date-bounded queries in this phase.

**Primary recommendation:** Use stateful React overlays (not Next.js parallel/intercepting routes) for the dose modal and craving toast; hand-roll the calendar grid (50 lines); keep all data access through `useLiveQuery` + existing Dexie schema.

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| dexie | ^4.3.0 | IndexedDB ORM | Already installed; EntityTable pattern established |
| dexie-react-hooks | ^4.2.0 | `useLiveQuery` for reactive UI | Already installed; used in Phase 1 |
| zustand | ^5.0.11 | Preferences persistence | Already installed; `usePreferences` hook exists |
| next | 16.1.6 | App Router, routing | Project foundation |
| tailwindcss | ^4 | Styling | Established green palette pattern |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @testing-library/react | ^16.3.2 | Component tests | All new components need RTL tests |
| fake-indexeddb | ^6.2.5 | Dexie mocking in Vitest | Any test that queries/writes Dexie |
| vitest | ^4.0.18 | Test runner | Already configured with jsdom |

### Not Needed for This Phase
| Instead of | Could Use | Why We Don't |
|------------|-----------|--------------|
| react-calendar | Hand-rolled grid | 50-line implementation; no library needed for dots-only calendar |
| @testing-library/user-event | Not installed — use `fireEvent` | `user-event` not in package.json; `fireEvent` is adequate for numpad buttons and simple clicks |
| Next.js parallel/intercepting routes | Simple `useState` modal | PWA modal is ephemeral; routing complexity not justified |
| `<input type="number">` for amount | Custom numpad | Native keyboard pops up on mobile; custom numpad gives full control of UX |

**No new production dependencies needed.** All required libraries are already installed.

---

## Architecture Patterns

### Recommended Project Structure

```
src/
├── app/
│   ├── layout.tsx              # Add TabBar here; wrap children
│   ├── page.tsx                # Replace placeholder → TodayScreen
│   ├── history/
│   │   ├── page.tsx            # CalendarView (monthly grid)
│   │   └── [date]/
│   │       └── page.tsx        # DayDetail (day's entries + edit)
│   └── settings/
│       └── page.tsx            # Already exists
├── components/
│   ├── AppInit.tsx             # Already exists
│   ├── TabBar.tsx              # NEW: fixed bottom nav
│   ├── DoseModal.tsx           # NEW: full-screen modal with numpad
│   ├── Numpad.tsx              # NEW: digit buttons (reusable)
│   ├── CravingToast.tsx        # NEW: slide-up intensity prompt
│   ├── SummaryCard.tsx         # NEW: today stats
│   ├── Timeline.tsx            # NEW: interleaved dose/craving list
│   ├── CalendarGrid.tsx        # NEW: monthly dots calendar
│   └── EntryEditForm.tsx       # NEW: edit/delete form
└── lib/
    ├── db.ts                   # Already exists (no changes needed)
    ├── store.ts                # Already exists (no changes needed)
    └── dateUtils.ts            # NEW: date helpers (startOfDay, formatRelative)
```

### Pattern 1: Full-Screen Modal via useState (not Next.js routing)

**What:** Today screen holds `isModalOpen` state; `DoseModal` renders as `fixed inset-0 z-50` overlay.
**When to use:** For flows that are purely ephemeral (no sharable URL needed, no back-navigation requirement).

```typescript
// src/app/page.tsx
'use client';
import { useState } from 'react';
import { DoseModal } from '@/components/DoseModal';
import { CravingToast } from '@/components/CravingToast';

export default function TodayScreen() {
  const [showDoseModal, setShowDoseModal] = useState(false);
  const [showCravingToast, setShowCravingToast] = useState(false);

  return (
    <>
      {/* main content */}
      {showDoseModal && (
        <DoseModal onClose={() => setShowDoseModal(false)} />
      )}
      {showCravingToast && (
        <CravingToast onDismiss={() => setShowCravingToast(false)} />
      )}
    </>
  );
}
```

### Pattern 2: useLiveQuery for Today's Data

**What:** Reactive Dexie queries that re-render components on any write to the observed tables.
**When to use:** All data reads in this phase — today's doses, today's cravings, day detail entries, calendar month entries.

```typescript
// Source: dexie-react-hooks, established in Phase 1
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';

function useTodayDoses() {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const startISO = startOfToday.toISOString();

  // ISO 8601 strings sort lexicographically — between() works correctly
  return useLiveQuery(
    () => db.doses.where('timestamp').aboveOrEqual(startISO).toArray(),
    [startISO]
  );
}

// For a specific calendar day (e.g., "2026-03-10"):
function useDayEntries(dateStr: string) {
  const start = new Date(dateStr);
  start.setHours(0, 0, 0, 0);
  const end = new Date(dateStr);
  end.setHours(23, 59, 59, 999);

  return useLiveQuery(
    () => Promise.all([
      db.doses.where('timestamp').between(start.toISOString(), end.toISOString(), true, true).toArray(),
      db.cravings.where('timestamp').between(start.toISOString(), end.toISOString(), true, true).toArray(),
    ]),
    [dateStr]
  );
}
```

**Key:** `useLiveQuery` returns `undefined` on first render (before query resolves) — always handle the `undefined` case to avoid crashes.

### Pattern 3: Dexie Write Operations

**What:** All writes go through Dexie directly (no abstraction layer needed at this scale).

```typescript
// Add dose
const id = await db.doses.add({
  amount: parseFloat(inputValue),
  unit: preferences.unit,
  gramsEquivalent: preferences.unit === 'grams'
    ? parseFloat(inputValue)
    : parseFloat(inputValue) * preferences.capsuleWeight,
  timestamp: selectedTime.toISOString(), // auto-set to now
  mood: selectedMood ?? undefined,       // optional
});

// Update craving intensity after one-tap save
await db.cravings.update(savedCravingId, { intensity: selectedIntensity });

// Edit dose
await db.doses.update(doseId, { amount, timestamp, mood });

// Delete dose (with confirmation guard in UI)
await db.doses.delete(doseId);
```

### Pattern 4: Calendar Grid (Hand-Rolled)

**What:** A pure-computation monthly grid — no library needed.
**When to use:** Simple dot-indicator calendar. No event dragging, no complex date math.

```typescript
// src/components/CalendarGrid.tsx
function buildMonthGrid(year: number, month: number): (Date | null)[][] {
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startDow = firstDay.getDay(); // 0 = Sunday

  const cells: (Date | null)[] = [
    ...Array(startDow).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1)),
  ];

  // Chunk into weeks
  const weeks: (Date | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}
```

Checking which days have entries: query all entries for the month once via `useLiveQuery`, then build a `Set<string>` of `"YYYY-MM-DD"` strings for O(1) dot lookup.

### Pattern 5: Custom Numpad

**What:** Grid of button elements — no `<input>` involved. State is a string accumulated by button presses.

```typescript
// Numpad state logic (pure — no side effects)
function applyNumpadKey(current: string, key: string): string {
  if (key === 'backspace') return current.slice(0, -1);
  if (key === '.' && current.includes('.')) return current; // only one decimal
  if (key === '0' && current === '0') return current;       // no leading zeros
  if (current.length >= 6) return current;                  // max 6 chars (e.g. 999.99)
  return current + key;
}
```

Buttons use `min-h-16` (64px) or `min-h-[72px]` for comfortable mobile touch targets (Apple HIG recommends 44pt minimum, 44×44px = 2.75rem).

### Pattern 6: Fixed Bottom Tab Bar with iOS Safe Area

**What:** `position: fixed` bar at bottom with `padding-bottom: env(safe-area-inset-bottom)` so it clears the iPhone home indicator.

Requires the viewport meta tag in `app/layout.tsx`:
```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

The body also needs bottom padding equal to the tab bar height so content isn't hidden:
```css
/* globals.css */
body {
  padding-bottom: calc(4rem + env(safe-area-inset-bottom, 0px));
}
```

Tab bar component structure:
```typescript
// src/components/TabBar.tsx
'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const tabs = [
  { href: '/', label: 'Today', icon: '●' },
  { href: '/history', label: 'History', icon: '◌' },
  { href: '/settings', label: 'Settings', icon: '⚙' },
];

export function TabBar() {
  const pathname = usePathname();
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 flex border-t border-green-200 bg-white"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      {tabs.map(tab => (
        <Link
          key={tab.href}
          href={tab.href}
          className={`flex flex-1 flex-col items-center py-3 text-xs
            ${pathname === tab.href ? 'text-green-700 font-medium' : 'text-green-400'}`}
        >
          <span className="text-lg">{tab.icon}</span>
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
```

Add `<TabBar />` to `src/app/layout.tsx` inside `<body>` alongside `<AppInit />`.

### Pattern 7: Time Since Last Dose

**What:** Derive relative time string from the last dose timestamp, updated on interval.

```typescript
function useTimeSinceLastDose(): string | null {
  const [now, setNow] = useState(Date.now());

  const lastDose = useLiveQuery(
    () => db.doses.orderBy('timestamp').last(),
    []
  );

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);

  if (!lastDose) return null;
  const diffMs = now - new Date(lastDose.timestamp).getTime();
  const diffMin = Math.floor(diffMs / 60_000);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  return diffHr < 24 ? `${diffHr}h ago` : `${Math.floor(diffHr / 24)}d ago`;
}
```

### Anti-Patterns to Avoid

- **Using Next.js parallel/intercepting routes for the dose modal:** Adds filesystem complexity, hyphens in slot names break routing, hard refreshes lose modal context. Use `useState` overlay instead.
- **Calling `new Date()` inside `useLiveQuery` callback:** Date computed once at query creation; subsequent renders won't recompute `startOfToday`. Compute date outside the callback and pass via deps array.
- **Rendering Zustand persisted state without `useHasMounted`:** Causes hydration mismatch in Next.js SSR. The `useHasMounted` guard is already established — use it anywhere `usePreferences` is read in a server-rendered component tree.
- **Using `<input type="number">` for amount entry:** Opens native keyboard on mobile, which covers half the screen and breaks the 10-second goal. Custom numpad is the correct solution.
- **Querying all doses then filtering in JS:** Use `where('timestamp').between()` to push filtering to IndexedDB's index. Calendar month queries over large datasets will degrade without this.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Reactive data binding to IndexedDB | Manual event listeners on IndexedDB | `useLiveQuery` | Dexie's range tree tracks exact records affected; far more efficient than change events |
| Preferences persistence | Manual localStorage serialize/deserialize | Zustand `persist` | Already implemented in `store.ts` |
| SSR/hydration guard | Custom isomorphic detection | `useHasMounted` hook | Already implemented; tested pattern |
| ISO timestamp range queries | Date.parse comparisons in JS filter | `db.table.where('timestamp').between()` | Uses IndexedDB index; O(log n) vs O(n) |
| App storage persistence | Custom IndexedDB persistence logic | `AppInit` calling `navigator.storage.persist()` | Already implemented |

**Key insight:** The data layer is fully built. Phase 2 is entirely UI work on top of an established, tested foundation.

---

## Common Pitfalls

### Pitfall 1: useLiveQuery Returns undefined on First Render

**What goes wrong:** Component renders before Dexie query resolves; destructuring `undefined` throws TypeError.
**Why it happens:** `useLiveQuery` is async — first render always returns `undefined`.
**How to avoid:** Always check: `const doses = useLiveQuery(...); if (!doses) return <Skeleton />;`
**Warning signs:** "Cannot read properties of undefined" errors in components that query Dexie.

### Pitfall 2: startOfToday Computed Inside useLiveQuery Callback

**What goes wrong:** Query fires with the correct date on first render, but when props/state change cause re-renders, the date captured in the closure is stale.
**Why it happens:** The callback is memoized; `new Date()` inside it is not re-evaluated unless deps change.
**How to avoid:** Compute `startISO` outside the callback, include it in the deps array.
```typescript
const startISO = useMemo(() => {
  const d = new Date(); d.setHours(0,0,0,0); return d.toISOString();
}, []); // stable for entire day
const doses = useLiveQuery(() => db.doses.where('timestamp').aboveOrEqual(startISO).toArray(), [startISO]);
```

### Pitfall 3: iOS Safe Area Not Applied to Tab Bar

**What goes wrong:** On iPhone X+, the fixed tab bar overlaps the home indicator gesture area, making the bottom tab inaccessible.
**Why it happens:** Default CSS doesn't account for `env(safe-area-inset-bottom)`.
**How to avoid:** Apply `viewport-fit=cover` meta tag AND `style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}` on the nav element. Also add matching body bottom padding.
**Warning signs:** Testing on physical device or Safari simulator shows clipped tab bar.

### Pitfall 4: Craving Intensity Update Race

**What goes wrong:** User taps intensity in the 3-second window, but the toast auto-dismisses before the `db.cravings.update()` resolves, leaving the craving without intensity.
**Why it happens:** Auto-dismiss timer fires regardless of pending async operations.
**How to avoid:** Store the saved craving ID in state immediately after `add()`. On intensity tap, call `update(id, {intensity})` and then dismiss. On auto-dismiss, just hide UI — the craving is already saved without intensity, which is valid.

### Pitfall 5: Decimal Handling in Numpad

**What goes wrong:** User types "4.", presses confirm — `parseFloat("4.")` returns `4` but display showed "4." which looks unfinished.
**Why it happens:** String-based numpad state can hold trailing decimal point.
**How to avoid:** Normalize on confirm: `parseFloat(inputValue) || 0`. Also guard against empty input (disabled Confirm button when `inputValue === '' || inputValue === '.'`).

### Pitfall 6: gramsEquivalent Calculation Using Stale capsuleWeight

**What goes wrong:** User changes capsule weight in Settings while dose modal is open; saved `gramsEquivalent` uses the old weight.
**Why it happens:** Modal reads capsule weight once on open via Zustand snapshot.
**How to avoid:** Read `preferences.capsuleWeight` at the moment Confirm is pressed, not at modal open time. Since Zustand re-renders on change, this is automatic if read inside the confirm handler from the store.

### Pitfall 7: Settings Page loses "Back" link after Tab Bar Integration

**What goes wrong:** Settings page currently shows `← Back` link to `/`. After integrating tab bar, this link becomes redundant and the back navigation model changes.
**Why it happens:** Settings page was built before navigation existed.
**How to avoid:** Remove the `← Back` link from the Settings page when adding the tab bar. The tab bar provides navigation back to any screen.

---

## Code Examples

### Writing a Dose

```typescript
// Source: Established Dexie 4 EntityTable pattern from Phase 1
import { db } from '@/lib/db';
import { usePreferences } from '@/lib/store';

async function saveDose(inputValue: string, selectedTime: Date, mood?: 'rough' | 'okay' | 'good') {
  const { unit, capsuleWeight } = usePreferences.getState(); // read at call time
  const amount = parseFloat(inputValue);
  const gramsEquivalent = unit === 'grams' ? amount : amount * capsuleWeight;

  await db.doses.add({
    amount,
    unit,
    gramsEquivalent,
    timestamp: selectedTime.toISOString(),
    mood,
  });
}
```

### One-Tap Craving Save with Deferred Intensity

```typescript
async function logCraving(setCravingToastState: (s: { id: number } | null) => void) {
  const id = await db.cravings.add({ timestamp: new Date().toISOString() });
  setCravingToastState({ id }); // show intensity prompt

  // auto-dismiss after 3s regardless of intensity selection
  setTimeout(() => setCravingToastState(null), 3000);
}

async function setIntensity(cravingId: number, intensity: 1|2|3|4|5) {
  await db.cravings.update(cravingId, { intensity });
}
```

### Today Screen Data Aggregation

```typescript
function useTodayStats() {
  const startISO = useMemo(() => {
    const d = new Date(); d.setHours(0, 0, 0, 0); return d.toISOString();
  }, []);

  const doses = useLiveQuery(
    () => db.doses.where('timestamp').aboveOrEqual(startISO).toArray(),
    [startISO]
  );
  const cravings = useLiveQuery(
    () => db.cravings.where('timestamp').aboveOrEqual(startISO).toArray(),
    [startISO]
  );

  if (doses === undefined || cravings === undefined) return undefined;

  const totalGrams = doses.reduce((sum, d) => sum + d.gramsEquivalent, 0);
  const doseCount = doses.length;
  const lastDose = doses.sort((a, b) => b.timestamp.localeCompare(a.timestamp))[0] ?? null;

  return { totalGrams, doseCount, lastDose, cravings, doses };
}
```

### Calendar Month Query

```typescript
function useMonthEntries(year: number, month: number) {
  // month is 0-indexed (JS Date convention)
  const startISO = useMemo(
    () => new Date(year, month, 1).toISOString(),
    [year, month]
  );
  const endISO = useMemo(
    () => new Date(year, month + 1, 0, 23, 59, 59, 999).toISOString(),
    [year, month]
  );

  return useLiveQuery(
    () => Promise.all([
      db.doses.where('timestamp').between(startISO, endISO, true, true).toArray(),
      db.cravings.where('timestamp').between(startISO, endISO, true, true).toArray(),
    ]),
    [startISO, endISO]
  );
}
```

### Formatting for Day Detail Route

The date segment in `/history/[date]` should use `YYYY-MM-DD` format (10-char ISO date). This is URL-safe, human-readable, and trivially parseable:

```typescript
// Navigate to day detail from calendar
const dateStr = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
router.push(`/history/${dateStr}`);

// Parse in [date]/page.tsx
const [year, month, day] = params.date.split('-').map(Number);
const startOfDay = new Date(year, month - 1, day);
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Next.js pages router for modals | App Router + `useState` overlay | Next.js 13+ | Simpler for ephemeral modals in single-user PWA |
| `window.localStorage` direct | Zustand `persist` middleware | Established in Phase 1 | Already done |
| Dexie class extension pattern | `EntityTable<T, K>` | Dexie 4.0 | Already done in Phase 1 |
| `type="number"` input on mobile | Custom numpad | Ongoing PWA best practice | Prevents keyboard popover; faster entry |

**Deprecated/outdated:**
- `dexie-react-hooks` `useLiveQuery` with no deps array: still works but prevents re-running when query parameters change. Always provide deps array.
- Next.js `<Head>` for viewport meta: use `export const metadata` or `<head>` in `layout.tsx` directly (App Router pattern).

---

## Open Questions

1. **Time picker for dose time edit field**
   - What we know: Dose time defaults to now; CONTEXT.md says "editable via time picker on the numpad screen"
   - What's unclear: HTML `<input type="time">` works on mobile browsers and opens a native time picker — simpler than a custom component. However, it renders differently across iOS/Android and can be visually inconsistent.
   - Recommendation: Use `<input type="time">` — within Claude's Discretion scope. It's functional, zero-dependency, and the visual inconsistency is acceptable for an edit field (not the primary fast-path).

2. **`@testing-library/user-event` absence**
   - What we know: Only `@testing-library/react` + `fireEvent` are installed. `user-event` is not in package.json.
   - What's unclear: Whether tests for numpad button interactions should use `userEvent` (more realistic) or `fireEvent` (already available).
   - Recommendation: Use `fireEvent.click` for numpad button tests — adequate for verifying state logic. If interaction-fidelity tests become needed in a future phase, add `@testing-library/user-event` then.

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
| DOSE-01 | Numpad accumulates digits, decimal, backspace correctly | unit | `npx vitest run src/lib/numpadUtils.test.ts` | ❌ Wave 0 |
| DOSE-01 | Confirm button triggers `db.doses.add()` with correct fields | unit | `npx vitest run src/components/DoseModal.test.tsx` | ❌ Wave 0 |
| DOSE-02 | Modal reads unit from `usePreferences` on open | unit | `npx vitest run src/components/DoseModal.test.tsx` | ❌ Wave 0 |
| DOSE-03 | Timestamp defaults to now (within 1 second) | unit | `npx vitest run src/components/DoseModal.test.tsx` | ❌ Wave 0 |
| DOSE-04 | Mood tag optional — dose saves without mood; saves with mood when selected | unit | `npx vitest run src/components/DoseModal.test.tsx` | ❌ Wave 0 |
| DOSE-05 | Toast renders after save and is not present before save | unit | `npx vitest run src/components/DoseModal.test.tsx` | ❌ Wave 0 |
| DOSE-06 | Edit form updates dose in Dexie | unit | `npx vitest run src/components/EntryEditForm.test.tsx` | ❌ Wave 0 |
| DOSE-07 | Delete removes dose from Dexie | unit | `npx vitest run src/components/EntryEditForm.test.tsx` | ❌ Wave 0 |
| CRAV-01 | "Log Craving" immediately calls `db.cravings.add()` | unit | `npx vitest run src/components/CravingToast.test.tsx` | ❌ Wave 0 |
| CRAV-02 | Intensity tap updates craving via `db.cravings.update()` | unit | `npx vitest run src/components/CravingToast.test.tsx` | ❌ Wave 0 |
| CRAV-03 | Cravings and doses are in separate Dexie tables | unit | `npx vitest run src/lib/db.test.ts` | ✅ (covered by existing schema test) |
| TDAY-01 | Today stats hook returns dose count from today only | unit | `npx vitest run src/lib/useTodayStats.test.ts` | ❌ Wave 0 |
| TDAY-02 | Running total sums `gramsEquivalent` correctly | unit | `npx vitest run src/lib/useTodayStats.test.ts` | ❌ Wave 0 |
| TDAY-03 | Time-since-last-dose formats correctly for minutes/hours/days | unit | `npx vitest run src/lib/dateUtils.test.ts` | ❌ Wave 0 |
| TDAY-04 | Today screen renders "Log Dose" and "Log Craving" buttons | unit | `npx vitest run src/app/page.test.tsx` | ❌ Wave 0 |
| HIST-01 | Calendar month query returns entries in date range only | unit | `npx vitest run src/lib/useMonthEntries.test.ts` | ❌ Wave 0 |
| HIST-02 | Edit and delete from day detail page updates/removes Dexie record | unit | `npx vitest run src/components/EntryEditForm.test.tsx` | ❌ Wave 0 |

### Sampling Rate
- **Per task commit:** `npx vitest run` (full suite — currently runs in < 1 second)
- **Per wave merge:** `npx vitest run`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps

- [ ] `src/lib/numpadUtils.ts` + `src/lib/numpadUtils.test.ts` — pure numpad state logic; covers DOSE-01
- [ ] `src/lib/dateUtils.ts` + `src/lib/dateUtils.test.ts` — `formatRelativeTime`, `startOfDay`, date segment formatting; covers TDAY-03
- [ ] `src/components/DoseModal.test.tsx` — covers DOSE-01 through DOSE-05; requires `fake-indexeddb/auto` import
- [ ] `src/components/CravingToast.test.tsx` — covers CRAV-01, CRAV-02
- [ ] `src/components/EntryEditForm.test.tsx` — covers DOSE-06, DOSE-07, HIST-02
- [ ] `src/lib/useTodayStats.test.ts` — covers TDAY-01, TDAY-02
- [ ] `src/app/page.test.tsx` — covers TDAY-04 (button presence smoke test)
- [ ] `src/lib/useMonthEntries.test.ts` — covers HIST-01

No new test infrastructure needed — Vitest, jsdom, RTL, and fake-indexeddb are all installed and configured.

---

## Sources

### Primary (HIGH confidence)
- Phase 1 codebase (`src/lib/db.ts`, `src/lib/store.ts`, `src/lib/db.test.ts`) — verified existing patterns, interfaces, query examples, and test infrastructure
- `package.json` — verified exact library versions installed
- `vitest.config.ts` — verified test environment (jsdom), alias configuration
- `.planning/phases/02-core-logging-loop/02-CONTEXT.md` — all locked decisions

### Secondary (MEDIUM confidence)
- [Dexie.js WhereClause.between() docs](https://dexie.org/docs/WhereClause/WhereClause.between()) — ISO string range query pattern; verified by existing `db.test.ts` which uses `aboveOrEqual` with ISO strings successfully
- [PWA safe area insets (DEV Community)](https://dev.to/marionauta/avoid-notches-in-your-pwa-with-just-css-al7) — `env(safe-area-inset-bottom)` + `viewport-fit=cover` pattern
- [Testing Library modal docs](https://testing-library.com/docs/example-react-modal/) — `fireEvent` for modal interaction testing

### Tertiary (LOW confidence — for directional guidance only)
- WebSearch results on Next.js parallel/intercepting route pitfalls — drove recommendation to use `useState` overlay instead; not verified against Next.js 16.1.6 specifically

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — verified from installed packages and Phase 1 code
- Architecture: HIGH — patterns derived from existing working code in the repository
- Pitfalls: HIGH for Dexie/hydration pitfalls (established in Phase 1 docs); MEDIUM for iOS safe area (cross-verified by multiple web sources)
- Test map: HIGH — all test infrastructure confirmed present and running

**Research date:** 2026-03-10
**Valid until:** 2026-04-10 (stable stack — no fast-moving dependencies)
