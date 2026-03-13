# Phase 6: Logging Drawers - Research

**Researched:** 2026-03-10
**Domain:** vaul bottom drawer, iOS keyboard avoidance, React form patterns
**Confidence:** HIGH

## Summary

Phase 6 replaces the full-screen DoseModal and ephemeral CravingToast with two bottom drawers using vaul. The vaul library (v1.1.2) is already confirmed as the correct tool — it handles drawer animation, drag behavior, and backdrop. The main technical challenge is keeping the confirm button visible above the iOS keyboard; vaul's built-in `repositionInputs` prop handles most cases, but iOS Safari has a known quirk (issue #619) where the drawer can shoot upward on input focus. The recommended workaround is `repositionInputs={false}` on iOS and letting the content scroll naturally, or relying on `dvh` units.

All supporting infrastructure already exists: GradientSlider (Phase 5), sanitizeDecimalInput pattern (DoseModal), Zustand unit/capsuleWeight preferences, and Dexie Dose/Craving interfaces with mood/intensity fields. The Dose interface currently uses a three-value enum for mood (`'rough' | 'okay' | 'good'`) — Phase 6 switches this to a normalized float (0–1) to match GradientSlider's output. The Craving interface has intensity as `1 | 2 | 3 | 4 | 5` — Phase 6 switches this to a normalized float (0–1) as well. Both DB schema changes require a Dexie version bump (v4) with migration.

The Advanced section for backfilling uses `<input type="date">` and `<input type="time">` as separate native inputs. iOS Safari supports both. Using `datetime-local` is not recommended because mobile support is unreliable for seconds precision.

**Primary recommendation:** Install vaul, build DoseDrawer and CravingDrawer as controlled components opened by existing page buttons, keep `repositionInputs` default (true) with a fallback UA-sniff to set false on iOS if testing reveals the #619 issue on physical device.

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Unit label tap-to-toggle: tap the unit label ("g" or "caps") next to the amount display — no segmented control
- Auto-convert on toggle using capsuleWeight from settings (e.g., 4.5g ÷ 0.5g/cap = 9 caps)
- Persist toggled unit to Zustand preferences — next drawer open remembers last-used unit
- Round converted amounts to 1 decimal place; drop trailing .0 (4.5g → 9 caps, 3.2g → 6.4 caps)

### Claude's Discretion
- Drawer height, snap points, and animation behavior (vaul configuration)
- iOS keyboard avoidance strategy (vaul #619 — spike needed on physical device)
- Confirm button placement relative to keyboard
- Mood gradient slider presentation in dose drawer (replacing discrete rough/okay/good buttons with GradientSlider red→yellow→green)
- Intensity gradient slider presentation in craving drawer (replacing 1-5 number buttons with GradientSlider)
- Whether sliders start visible or hidden, default values, label placement
- Advanced section (backfill) layout: date/time picker style, collapsed by default
- Overall drawer layout and spacing
- Dose confirmation feedback (currently green checkmark toast)
- "Resisting? Log as craving instead" link placement in drawer context

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| DLOG-01 | User logs a dose via bottom drawer (not full-screen modal) with device keyboard | vaul Drawer.Root + Drawer.Content pattern; controlled open/close from page.tsx |
| DLOG-02 | User can toggle between grams and capsules in the dose drawer (capsules convert via settings) | Zustand usePreferences already has unit + capsuleWeight; tap-to-toggle locked; conversion formula confirmed |
| DLOG-03 | Dose drawer includes mood gradient slider (red→yellow→green, normalized 0–1) | GradientSlider already built; DB schema needs v4 migration to store float instead of enum |
| DLOG-04 | Dose drawer has collapsible Advanced section for setting custom date/time (backfilling) | Native `<input type="date">` + `<input type="time">` confirmed for iOS Safari; collapsed by default |
| CRAV-04 | User logs a craving via bottom drawer with intensity gradient slider | New CravingDrawer component; CravingToast replaced; DB schema needs v4 migration for float intensity |
| CRAV-05 | Craving drawer uses same visual pattern as dose drawer | Shared drawer shell pattern; same layout structure |
</phase_requirements>

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| vaul | ^1.1.2 | Bottom drawer with drag, animation, backdrop | Confirmed in CONTEXT.md; React 19 compatible; the project decision |
| Zustand (usePreferences) | ^5.0.11 | Unit + capsuleWeight state | Already installed; unit/capsuleWeight fields exist |
| Dexie (db) | ^4.3.0 | Dose + Craving persistence | Already installed; interfaces defined |
| GradientSlider | local | Mood and intensity sliders | Built in Phase 5; colors[] prop ready |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| lucide-react | ^0.577.0 | ChevronDown for Advanced section toggle | Already installed |
| @testing-library/react | ^16.3.2 | Component tests | All drawer tests |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| vaul | react-spring/bottom-sheet | vaul is the project decision; don't explore |
| native date+time inputs | MUI DateTimePicker | No external date library needed — native inputs work on iOS for hours+minutes |
| GradientSlider | discrete buttons | Discrete buttons exist today; GradientSlider is the Phase 6 migration target |

**Installation:**
```bash
pnpm add vaul
```

---

## Architecture Patterns

### Recommended Component Structure
```
src/components/
├── DoseDrawer.tsx        # Replaces DoseModal.tsx
├── DoseDrawer.test.tsx   # Tests for DoseDrawer
├── CravingDrawer.tsx     # Replaces CravingToast.tsx
└── CravingDrawer.test.tsx
```

DoseModal.tsx and CravingToast.tsx are deleted after drawers are integrated.

### Pattern 1: Controlled vaul Drawer

vaul uses controlled state when the parent manages open/close (which is required here — the "Log Dose" button is in page.tsx, not inside the drawer).

```tsx
// Source: https://vaul.emilkowal.ski/getting-started
'use client';
import { Drawer } from 'vaul';

interface DoseDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onLogCraving: () => void;
}

export function DoseDrawer({ open, onOpenChange, onLogCraving }: DoseDrawerProps) {
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40 z-40" />
        <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-2xl outline-none flex flex-col max-h-[90dvh]">
          <Drawer.Handle className="mx-auto mt-3 mb-2 h-1.5 w-12 rounded-full bg-stone-300" />
          {/* drawer body */}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
```

**Key vaul props for this phase:**
- `open` / `onOpenChange` — controlled mode (required since trigger is in page.tsx)
- `dismissible={true}` (default) — drag to dismiss works
- `modal={true}` (default) — backdrop blocks interaction behind drawer
- `repositionInputs` — leave default (true); fallback to false with UA sniff if iOS #619 reproduces on physical device
- No snap points needed — single height, drawer closes or stays open

### Pattern 2: Unit Label Tap-to-Toggle

The unit label ("g" or "caps") is a `<button>` placed inline next to the amount. On tap it toggles unit in Zustand and converts the current input value.

```tsx
// Conversion formula (locked decision from CONTEXT.md)
function convertAmount(value: string, fromUnit: Unit, toUnit: Unit, capsuleWeight: number): string {
  const num = parseFloat(value);
  if (isNaN(num) || num === 0) return value;

  let converted: number;
  if (fromUnit === 'grams' && toUnit === 'capsules') {
    converted = num / capsuleWeight;
  } else {
    converted = num * capsuleWeight;
  }

  // Round to 1 decimal, drop trailing .0
  const rounded = Math.round(converted * 10) / 10;
  return rounded % 1 === 0 ? String(Math.round(rounded)) : String(rounded);
}

function handleUnitToggle() {
  const nextUnit = unit === 'grams' ? 'capsules' : 'grams';
  if (input !== '') {
    setInput(convertAmount(input, unit, nextUnit, capsuleWeight));
  }
  setUnit(nextUnit); // persists to Zustand
}
```

### Pattern 3: GradientSlider Integration for Mood

Dose drawer maps mood to a 0–1 float for DB storage. The slider is optional — undefined means no mood logged.

```tsx
// Mood slider (red → yellow → green)
const MOOD_COLORS = ['#ef4444', '#eab308', '#22c55e'];

const [mood, setMood] = useState<number | undefined>(undefined);

// In render:
<GradientSlider
  value={mood ?? 0.5}
  onChange={setMood}
  colors={MOOD_COLORS}
  aria-label="Mood"
/>
```

DB schema: `mood` field on Dose needs to change from `'rough' | 'okay' | 'good'` to `number | undefined`. This requires a Dexie v4 migration (no store changes, just a version bump so the migration hook runs; existing data can keep old values or be nulled).

Similarly, Craving `intensity` changes from `1 | 2 | 3 | 4 | 5` to `number | undefined`.

### Pattern 4: Advanced Section (Backfill) — Collapsible

```tsx
const [showAdvanced, setShowAdvanced] = useState(false);
// Default timestamp = now, only override if user opens Advanced
const [customDate, setCustomDate] = useState<string>(''); // YYYY-MM-DD
const [customTime, setCustomTime] = useState<string>(''); // HH:mm

// Effective timestamp for DB write:
function getTimestamp(): string {
  if (showAdvanced && customDate && customTime) {
    return new Date(`${customDate}T${customTime}`).toISOString();
  }
  return new Date().toISOString();
}
```

Use `<input type="date">` and `<input type="time">` as separate native inputs (not datetime-local). iOS Safari supports both. Collapsed by default; a "Advanced" chevron button toggles `showAdvanced`.

### Pattern 5: iOS Keyboard Strategy

vaul's default `repositionInputs={true}` automatically adjusts drawer position when keyboard appears. The known issue #619 (drawer shoots upward on iOS) has this workaround if needed on physical device:

```tsx
// UA-sniff — only needed if #619 reproduces during physical device spike
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);

<Drawer.Root repositionInputs={isIOS ? false : true}>
```

When `repositionInputs={false}`, the drawer stays put and the keyboard overlaps. To keep the confirm button visible with this fallback, place the confirm button at the bottom of the drawer content and ensure the drawer content div is scrollable (`overflow-y-auto`).

Using `max-h-[90dvh]` on `Drawer.Content` ensures the drawer uses dynamic viewport height (shrinks when keyboard is visible on supporting browsers).

### Pattern 6: Confirm Button Above Keyboard

The confirm button must not be buried. Structural approach:

```tsx
<Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-2xl outline-none flex flex-col max-h-[90dvh]">
  <Drawer.Handle />

  {/* Scrollable body */}
  <div className="flex-1 overflow-y-auto px-4 pt-2 pb-0">
    {/* amount input, sliders, advanced section */}
  </div>

  {/* Sticky confirm — always visible at drawer bottom */}
  <div className="px-4 py-3 border-t border-stone-100" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
    <button className="w-full py-4 rounded-lg bg-teal-600 text-white font-semibold text-lg">
      Log dose
    </button>
  </div>
</Drawer.Content>
```

`safe-area-inset-bottom` handles iPhone home bar. The scrollable inner div means even if the keyboard reduces viewport height, the confirm button remains visible because it's outside the scroll area.

### Anti-Patterns to Avoid

- **Using `Drawer.Trigger` inside vaul** — the trigger is in page.tsx; use controlled `open`/`onOpenChange` instead
- **`input[type=number]`** — use `type="text" inputMode="decimal"` per established project pattern
- **`input[type=datetime-local]`** — iOS mobile support unreliable for seconds; use separate date + time inputs
- **Leaving mood/intensity as enum/integer** — GradientSlider emits floats; store as `number` (0–1)
- **Full-screen modal** — Phase 6 specifically replaces the full-screen DoseModal pattern

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Bottom drawer with drag | Custom animated div | vaul | vaul handles velocity, snap physics, backdrop, ARIA, dismiss-on-outside-click |
| Gradient slider | Custom canvas/SVG | GradientSlider (Phase 5) | Already built and tested |
| Input sanitization | New regex parser | Extract `sanitizeDecimalInput` from DoseModal.tsx | Already tested; prevents multi-dot, non-numeric |

**Key insight:** The project already has all primitives. Phase 6 is assembly, not invention.

---

## Common Pitfalls

### Pitfall 1: Drawer Shoots Up on iOS (vaul #619)
**What goes wrong:** When user taps the numeric input inside the drawer on iOS Safari, the keyboard opens and vaul's `repositionInputs=true` logic conflicts with iOS's own scroll-into-view behavior, shooting the drawer off-screen upward.
**Why it happens:** iOS scrolls the focused element into view AND vaul adds bottom padding simultaneously.
**How to avoid:** Spike on physical iPhone first. If it reproduces, set `repositionInputs={false}` with UA sniff. Ensure the confirm button is in a sticky/fixed footer outside the scroll container so it remains visible even without repositioning.
**Warning signs:** Input disappears from view after keyboard opens; drawer content is partially off-screen.

### Pitfall 2: DB Schema Mismatch for Mood/Intensity
**What goes wrong:** DoseModal currently stores `mood` as `'rough' | 'okay' | 'good'`. GradientSlider returns a float. Writing a float into a field typed as the old enum causes TypeScript errors and potentially corrupt history reads.
**Why it happens:** Phase 5 added GradientSlider but didn't migrate the DB interface — that was left for Phase 6.
**How to avoid:** Before writing DoseDrawer, update `db.ts` Dose interface to `mood?: number`, Craving interface to `intensity?: number`, and add Dexie version 4 (no store schema changes needed, just the version bump to trigger migration).
**Warning signs:** TypeScript errors on `db.doses.add({ ..., mood: sliderValue })`.

### Pitfall 3: Unit Toggle Loses Input Value
**What goes wrong:** User types "4.5", taps "g" label to switch to capsules, input resets to "" or shows wrong value.
**Why it happens:** Forgetting to run the conversion before toggling unit state.
**How to avoid:** Always convert the current `input` string before calling `setUnit()`. If input is empty, toggle unit without conversion. Round to 1 decimal, drop trailing `.0`.
**Warning signs:** Amount shown after toggle is unexpected or blank.

### Pitfall 4: Confirm Button Hidden Behind Home Bar
**What goes wrong:** On iPhone, the bottom drawer confirm button is hidden behind the home indicator bar.
**Why it happens:** Missing `safe-area-inset-bottom` padding.
**How to avoid:** `style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}` on the confirm button container.
**Warning signs:** Button visible in browser DevTools but cut off on real iPhone.

### Pitfall 5: Drawer Stays Open After Successful Log
**What goes wrong:** After `db.doses.add()` succeeds, drawer stays open.
**Why it happens:** `onOpenChange(false)` not called after successful save.
**How to avoid:** Call `onOpenChange(false)` (or a local close handler) in the success path after showing brief confirmation feedback.

---

## Code Examples

### Full vaul Drawer Shell
```tsx
// Source: https://vaul.emilkowal.ski/getting-started
<Drawer.Root open={open} onOpenChange={onOpenChange}>
  <Drawer.Portal>
    <Drawer.Overlay className="fixed inset-0 bg-black/40 z-40" />
    <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-2xl outline-none flex flex-col max-h-[90dvh]">
      <Drawer.Handle className="mx-auto mt-3 mb-2 h-1.5 w-12 rounded-full bg-stone-300" />
      <div className="flex-1 overflow-y-auto px-4 pt-2">
        {/* content */}
      </div>
      <div className="px-4 py-3 border-t border-stone-100" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
        <button>Confirm</button>
      </div>
    </Drawer.Content>
  </Drawer.Portal>
</Drawer.Root>
```

### sanitizeDecimalInput (extract from DoseModal.tsx)
```tsx
// Source: src/components/DoseModal.tsx — extract to shared util or inline in drawers
function sanitizeDecimalInput(value: string): string {
  const filtered = value.replace(/[^\d.]/g, '');
  const parts = filtered.split('.');
  if (parts.length > 2) {
    return parts[0] + '.' + parts.slice(1).join('');
  }
  return filtered;
}
```

### Unit Conversion (exact formula per locked decision)
```tsx
// Round to 1 decimal; drop trailing .0
function convertAmount(value: string, fromUnit: Unit, toUnit: Unit, capsuleWeight: number): string {
  const num = parseFloat(value);
  if (isNaN(num) || num === 0) return value;
  const raw = fromUnit === 'grams' ? num / capsuleWeight : num * capsuleWeight;
  const rounded = Math.round(raw * 10) / 10;
  return rounded % 1 === 0 ? String(Math.round(rounded)) : String(rounded);
}
```

### Advanced Section Toggle
```tsx
<button
  onClick={() => setShowAdvanced((v) => !v)}
  className="flex items-center gap-1 text-sm text-stone-500 py-2"
  aria-expanded={showAdvanced}
>
  <ChevronDown
    size={16}
    className={`transition-transform duration-200 ${showAdvanced ? 'rotate-180' : ''}`}
  />
  Advanced
</button>
{showAdvanced && (
  <div className="flex gap-2 mt-1">
    <input type="date" value={customDate} onChange={(e) => setCustomDate(e.target.value)}
      className="flex-1 border border-stone-300 rounded-lg px-3 py-2 text-sm" />
    <input type="time" value={customTime} onChange={(e) => setCustomTime(e.target.value)}
      className="flex-1 border border-stone-300 rounded-lg px-3 py-2 text-sm" />
  </div>
)}
```

### Dexie v4 Migration (mood/intensity type change)
```typescript
// Source: existing pattern in src/lib/db.ts
// Update interfaces:
export interface Dose {
  id: number;
  amount: number;
  unit: 'grams' | 'capsules';
  gramsEquivalent: number;
  timestamp: string;
  mood?: number; // was: 'rough' | 'okay' | 'good'
}

export interface Craving {
  id: number;
  intensity?: number; // was: 1 | 2 | 3 | 4 | 5
  timestamp: string;
}

// Version bump — no store schema change needed
db.version(4).stores({
  doses: '++id, timestamp, unit',
  cravings: '++id, timestamp',
  settings: 'key',
});
// No .upgrade() needed — old mood/intensity values remain; reads coerce gracefully
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Full-screen modal (DoseModal) | Bottom drawer (vaul) | Phase 6 | Keyboard doesn't push away confirm button; faster UX |
| Discrete mood buttons (rough/okay/good) | GradientSlider red→yellow→green | Phase 6 | Continuous value 0–1; richer data |
| Discrete intensity buttons (1–5) | GradientSlider red→yellow→green | Phase 6 | Continuous value 0–1; richer data |
| Ephemeral toast (CravingToast) | CravingDrawer (same vaul pattern) | Phase 6 | Consistent UX; slider visible before confirm |

**Deprecated/outdated after Phase 6:**
- `src/components/DoseModal.tsx` — deleted, replaced by DoseDrawer
- `src/components/CravingToast.tsx` — deleted, replaced by CravingDrawer
- `DoseModal.test.tsx` — deleted, replaced by DoseDrawer.test.tsx
- `CravingToast.test.tsx` — deleted, replaced by CravingDrawer.test.tsx
- Dexie Dose.mood enum type — replaced with `number`
- Dexie Craving.intensity integer union — replaced with `number`

---

## Open Questions

1. **vaul #619 on physical iPhone**
   - What we know: vaul #619 is an open bug where the drawer shoots upward on iOS input focus; `repositionInputs={false}` is the documented workaround
   - What's unclear: Whether the bug reproduces on iOS 17+ with vaul 1.1.2; the issue was filed on 17.4
   - Recommendation: First task in Phase 6 should be a physical device spike. If it reproduces, add the UA-sniff fix. If not, leave `repositionInputs` default.

2. **Mood/intensity data continuity for existing records**
   - What we know: DB v4 migration drops no stores; old mood enum values ('rough', 'okay', 'good') will remain in IndexedDB as strings; reading them back as `number` will yield `undefined` (TypeScript type is `number | undefined`)
   - What's unclear: Whether the Timeline or Progress charts read mood/intensity values that would display incorrectly
   - Recommendation: Search for mood/intensity reads in Timeline.tsx and other components; if they display old string values, add a safe display guard (e.g., `typeof mood === 'number'`).

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.0.18 + @testing-library/react 16.3.2 |
| Config file | vitest.config.ts (root) |
| Quick run command | `pnpm test` |
| Full suite command | `pnpm test` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| DLOG-01 | DoseDrawer renders and opens via controlled prop | unit | `pnpm test DoseDrawer` | No — Wave 0 |
| DLOG-01 | Dose saved to Dexie on confirm | unit | `pnpm test DoseDrawer` | No — Wave 0 |
| DLOG-01 | Confirm button disabled when input is empty | unit | `pnpm test DoseDrawer` | No — Wave 0 |
| DLOG-02 | Unit label tap toggles unit in Zustand | unit | `pnpm test DoseDrawer` | No — Wave 0 |
| DLOG-02 | Amount converts on unit toggle (grams→capsules) | unit | `pnpm test DoseDrawer` | No — Wave 0 |
| DLOG-02 | Trailing .0 dropped after conversion | unit | `pnpm test DoseDrawer` | No — Wave 0 |
| DLOG-03 | Mood slider renders with gradient colors | unit | `pnpm test DoseDrawer` | No — Wave 0 |
| DLOG-03 | Mood value saved as float in dose record | unit | `pnpm test DoseDrawer` | No — Wave 0 |
| DLOG-03 | Dose saves without mood when slider untouched | unit | `pnpm test DoseDrawer` | No — Wave 0 |
| DLOG-04 | Advanced section hidden by default | unit | `pnpm test DoseDrawer` | No — Wave 0 |
| DLOG-04 | Advanced section toggles on button click | unit | `pnpm test DoseDrawer` | No — Wave 0 |
| DLOG-04 | Custom date+time used as timestamp when set | unit | `pnpm test DoseDrawer` | No — Wave 0 |
| CRAV-04 | CravingDrawer renders with intensity slider | unit | `pnpm test CravingDrawer` | No — Wave 0 |
| CRAV-04 | Craving saved to Dexie on confirm | unit | `pnpm test CravingDrawer` | No — Wave 0 |
| CRAV-05 | CravingDrawer uses same visual shell as DoseDrawer | unit | `pnpm test CravingDrawer` | No — Wave 0 |

### Sampling Rate
- **Per task commit:** `pnpm test`
- **Per wave merge:** `pnpm test`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `src/components/DoseDrawer.test.tsx` — covers DLOG-01, DLOG-02, DLOG-03, DLOG-04
- [ ] `src/components/CravingDrawer.test.tsx` — covers CRAV-04, CRAV-05

*(No framework install needed — Vitest + @testing-library/react already installed)*

---

## Sources

### Primary (HIGH confidence)
- vaul official docs (vaul.emilkowal.ski/api) — Drawer.Root props, component API
- vaul official docs (vaul.emilkowal.ski/inputs) — repositionInputs, keyboard handling
- vaul official docs (vaul.emilkowal.ski/getting-started) — installation, basic usage code
- npm registry (`npm view vaul version`) — confirmed current version 1.1.2

### Secondary (MEDIUM confidence)
- vaul GitHub issue #619 (github.com/emilkowalski/vaul/issues/619) — iOS keyboard bug description and workarounds; open as of research date
- franciscomoretti.com/blog (dvh units for keyboard overlap) — verified by MDN and browser behavior
- Existing project code (DoseModal.tsx, GradientSlider.tsx, store.ts, db.ts) — HIGH confidence; read directly

### Tertiary (LOW confidence)
- WebSearch: datetime-local iOS support — multiple sources agree hours+minutes work; LOW confidence on edge cases

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — vaul 1.1.2 confirmed; all other libraries already installed
- Architecture: HIGH — patterns derived from existing project code and official vaul docs
- Pitfalls: HIGH for #619 (documented open issue); MEDIUM for DB migration (standard Dexie pattern, no prior data loss)
- iOS keyboard behavior: MEDIUM — documented but requires physical device spike to confirm

**Research date:** 2026-03-10
**Valid until:** 2026-04-10 (vaul is unmaintained; no breaking changes expected; iOS Safari behavior is stable)
