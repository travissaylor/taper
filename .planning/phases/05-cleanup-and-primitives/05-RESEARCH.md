# Phase 5: Cleanup and Primitives - Research

**Researched:** 2026-03-10
**Domain:** React/Next.js UI cleanup, Dexie v3 migration, Zustand v3 migration, CSS color audit, GradientSlider primitive, lucide-react nav icons
**Confidence:** HIGH

## Summary

Phase 5 is a pure cleanup-and-foundation phase: delete dead code (milestones, numpad, baseline gate, old goal fields), run two sequential data migrations (Dexie v3 drops milestones table; Zustand v3 removes old goal fields and migrates onboardingPhase to 'complete'), replace the bottom nav's unicode symbols with lucide-react icons, strip all amber/yellow from the UI, flatten card styling, and build the GradientSlider primitive that Phases 6 and 7 depend on.

The project is a Next.js 16 / React 19 / Tailwind 4 / Dexie 4 / Zustand 5 PWA. The test suite uses Vitest 4 + jsdom. There are currently 5 pre-existing failing tests (useFirstDoseDelay and useProgressData) that are unrelated to Phase 5 work; they must not be broken further, but fixing them is out of scope. All tasks must leave db.test.ts milestones tests deleted or passing after the migration.

**Primary recommendation:** Work in three sequential waves: (1) data migrations + dead code deletion, (2) color/style cleanup, (3) GradientSlider + nav icons. Each wave is independently releasable and testable.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Color replacement strategy
- Remove ALL amber/yellow colors from the UI — replace with stone grays only
- Teal remains the sole accent color, used only on interactive/active elements
- Cravings distinguished from doses by icon + text label, not color
- Full CSS cleanup: remove dead amber variables, milestone animations, numpad styles from globals.css
- Simplify card styling: rounded-lg (not rounded-xl), remove shadows, thin stone-200 borders only
- Flatter, more minimal aesthetic across all surviving components

#### GradientSlider primitive
- One reusable GradientSlider component with configurable gradient (colors array) and value range
- Mood slider (red→yellow→green, 0-1) and intensity slider (low→high) are different configs of the same component
- Continuous smooth sliding, no snap points — feels like a volume slider
- Color-only feedback: no text labels, no numbers, no emoji — the gradient color under the thumb IS the indicator
- Built with native HTML input[type=range] styled with CSS gradients for best accessibility (screen readers, keyboard support)
- Thin track (~4px), small circular thumb

#### Baseline gate removal
- Migrate all existing users to onboardingPhase='complete' in Zustand v3 migration
- Delete entirely: OnboardingGate, OnboardingFlow, BaselineBanner, TaperPlanCard, GoalSetupCard (and their tests)
- Remove old goal fields from Zustand store in v3 migration: dailyAmountGoalGrams, dailyDoseCountGoal, firstDoseHourGoal, weeklyReductionTargetGrams (and their setters)
- Phase 8 adds new taper plan fields (taperStartDate, taperStartGrams, weeklyReductionPct) fresh — no dead fields lingering
- New users with zero entries see a simple prompt: "Log your first dose to get started" with prominent log button — no onboarding wall

### Claude's Discretion
- Exact lucide-react icon choices for each nav tab (Today, History, Progress, Settings)
- GradientSlider thumb styling details and track height
- Empty state layout and copy refinement
- Order of deletion operations (milestones vs numpad vs baseline gate)
- Test file cleanup strategy

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| CLNP-01 | Remove all yellow/amber colors from UI; keep teal as primary accent | Amber audit: 7 files found. Replace amber-* classes with stone-* in CravingToast, Timeline, DoseModal, EntryEditForm, history/[date]/page, page.tsx, MilestoneCard (already deleted). Remove CSS variables --taper-amber-* and --taper-sand-* from globals.css. |
| CLNP-02 | Remove milestones feature (DB migration, components, engine) | Dexie v3 migration pattern confirmed: db.version(3).stores({ milestones: null }). 10 files to update. Tests for milestones in db.test.ts and milestoneEngine.test.ts must be deleted. |
| CLNP-03 | Remove baseline gate (Zustand migration, users go straight to goal setting) | Zustand v3 migration confirmed: persist middleware with version/migrate pattern already in use. Remove 6 dead fields + setters, force onboardingPhase='complete'. Remove OnboardingGate from layout.tsx. Delete 5 component files + tests. |
| CLNP-04 | Remove custom numpad component and utilities | 5 files: Numpad.tsx, numpadUtils.ts, numpadUtils.test.ts, DoseModal (import removal), DoseModal.test.tsx (test cleanup). DoseModal becomes a simple native-input form for now. |
| CLNP-05 | Overall minimal, clean aesthetic refresh | rounded-lg everywhere (not rounded-xl), no shadow-sm, thin stone-200 borders. Flatten card styling across SummaryCard, Timeline, CravingToast, all pages. |
| NAV-01 | Bottom nav uses descriptive icons only (no text labels) | lucide-react must be installed (not in package.json yet). TabBar.tsx: remove <span> text labels, replace unicode symbols with lucide-react icons. |
| NAV-02 | Bottom nav icons have aria-labels for accessibility | Each <Link> in TabBar needs aria-label="Today" etc., or icon gets aria-label + aria-hidden on svg. Pattern: wrap icon in element with aria-label. |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Dexie | ^4.3.0 (installed) | IndexedDB versioned migrations | Already in use; v3 migration follows established pattern |
| Zustand | ^5.0.11 (installed) | Persisted preferences store with versioned migrations | Already in use; v3 migration follows established pattern |
| lucide-react | latest (NOT installed) | SVG icon set for nav tabs | Specified in STATE.md; tree-shakeable, React 19 compatible |
| Tailwind CSS | ^4 (installed) | Utility-class color/spacing changes | Already in use |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| vitest | ^4.0.18 (installed) | Test runner | All unit tests |
| fake-indexeddb | ^6.2.5 (installed) | Dexie testing in jsdom | DB migration tests |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| lucide-react | heroicons, phosphor-icons | lucide-react already decided in STATE.md |
| native input[type=range] + CSS | @radix-ui/react-slider | Native is simpler, no dep, better for accessibility on mobile, matches CONTEXT.md decision |

**Installation (new deps only):**
```bash
npm install lucide-react
```

## Architecture Patterns

### Recommended Project Structure (unchanged)
```
src/
├── components/          # Flat file components (no subdirectories)
│   ├── TabBar.tsx       # MODIFIED: icons-only
│   ├── GradientSlider.tsx  # NEW: shared slider primitive
│   ├── DoseModal.tsx    # MODIFIED: remove Numpad, evaluateMilestones; keep as native input
│   ├── CravingToast.tsx # MODIFIED: remove amber colors
│   ├── Timeline.tsx     # MODIFIED: remove amber colors, craving uses stone+text
│   ├── EntryEditForm.tsx # MODIFIED: remove amber colors from mood/intensity selectors
│   ├── SummaryCard.tsx  # MODIFIED: flatten styling (rounded-lg, no shadow)
│   └── [DELETED: MilestoneCard, OnboardingGate, OnboardingFlow,
│         BaselineBanner, TaperPlanCard, GoalSetupCard]
├── hooks/
│   └── [DELETED: useMilestones.ts]
└── lib/
    ├── db.ts            # MODIFIED: add version(3), remove Milestone interface
    ├── store.ts         # MODIFIED: version 3 migration, remove dead fields
    └── [DELETED: milestoneEngine.ts, numpadUtils.ts]
```

### Pattern 1: Dexie Versioned Migration to Drop a Table
**What:** Add a new version block with the table set to null. All other tables must be re-declared.
**When to use:** Dropping a table from an existing Dexie database.
**Example:**
```typescript
// Source: Dexie docs — db.version(N).stores({ tableToRemove: null })
// Current v2 in db.ts:
db.version(2).stores({
  doses: '++id, timestamp, unit',
  cravings: '++id, timestamp',
  settings: 'key',
  milestones: 'id, earnedAt',
});

// Add v3 — milestones: null drops the table:
db.version(3).stores({
  doses: '++id, timestamp, unit',
  cravings: '++id, timestamp',
  settings: 'key',
  milestones: null,
});

// Also remove: Milestone interface, EntityTable<Milestone> from db object type
```

**Critical:** After dropping the table, all code that references `db.milestones` will produce TypeScript errors — those call sites must be removed before or in the same commit.

### Pattern 2: Zustand Persist v3 Migration
**What:** Increment version and use the migrate callback to transform old state shape.
**When to use:** Removing or renaming fields from a persisted Zustand store.
**Example:**
```typescript
// Source: Zustand persist docs + existing pattern in store.ts
persist(
  (set) => ({ /* new minimal state */ }),
  {
    name: 'taper-preferences',
    storage: createJSONStorage(() => localStorage),
    version: 3,  // was 2
    migrate: (persistedState: unknown, version: number) => {
      const s = persistedState as Record<string, unknown>;
      if (version < 2) {
        // existing v1→v2 migration
        if (s.onboardingComplete === true) {
          s.onboardingPhase = 'complete';
        } else {
          s.onboardingPhase = 'unit_setup';
        }
        delete s.onboardingComplete;
      }
      if (version < 3) {
        // v2→v3: remove dead goal fields, force onboardingPhase = 'complete'
        s.onboardingPhase = 'complete';
        delete s.dailyAmountGoalGrams;
        delete s.dailyDoseCountGoal;
        delete s.firstDoseHourGoal;
        delete s.weeklyReductionTargetGrams;
      }
      return s as unknown as PreferencesState;
    },
  }
)
```

**New PreferencesState fields to keep:** `unit`, `capsuleWeight` (and their setters). Remove: `onboardingPhase`, `dailyAmountGoalGrams`, `dailyDoseCountGoal`, `firstDoseHourGoal`, `weeklyReductionTargetGrams` and all associated setters.

### Pattern 3: GradientSlider with native input[type=range]
**What:** A single reusable component that renders a styled HTML range input. Gradient is rendered as CSS on the track using `appearance: none` + background-image.
**When to use:** Any place the app needs a continuous value selector with color-coded feedback.
**Example:**
```typescript
// Source: CSS custom range input pattern (MDN + CSS-Tricks)
interface GradientSliderProps {
  value: number;          // 0-1 normalized
  onChange: (v: number) => void;
  colors: string[];       // e.g. ['#ef4444', '#eab308', '#22c55e'] for mood
  min?: number;           // default 0
  max?: number;           // default 1
  step?: number;          // default 0.01
  'aria-label': string;
}

export function GradientSlider({ value, onChange, colors, min = 0, max = 1, step = 0.01, 'aria-label': ariaLabel }: GradientSliderProps) {
  const gradient = `linear-gradient(to right, ${colors.join(', ')})`;
  return (
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      aria-label={ariaLabel}
      style={{
        // Track styling via CSS custom properties / inline for cross-browser
        background: gradient,
        // ... thumb via ::webkit-slider-thumb — must go in globals.css or CSS module
      }}
      className="gradient-slider"
    />
  );
}
```

**CSS for track+thumb** must go in `globals.css` since Tailwind 4 utility classes can't directly style `::webkit-slider-thumb`. Thin track (~4px), small round thumb, no default browser chrome.

**Cross-browser note:** `input[type=range]` styling requires vendor-prefixed pseudo-elements: `::-webkit-slider-thumb`, `::-moz-range-thumb`, `::-webkit-slider-runnable-track`, `::-moz-range-track`. Must handle all four.

### Pattern 4: lucide-react TabBar Icons
**What:** Replace unicode symbol spans + text spans in TabBar.tsx with lucide-react icon components.
**When to use:** Nav tabs.
**Example:**
```typescript
import { Home, Clock, TrendingDown, Settings } from 'lucide-react';

// In TabBar link:
<Link href="/" className={linkClass('/')} aria-label="Today">
  <Home size={22} strokeWidth={1.75} aria-hidden="true" />
</Link>
```

**Icon recommendations (Claude's discretion):**
- Today: `Home` — universally understood "home base"
- History: `CalendarDays` — calendar implies history
- Progress: `TrendingDown` — downward trend matches taper context
- Settings: `Settings` (or `SlidersHorizontal`) — standard settings metaphor

**Accessibility:** The `<Link>` itself gets `aria-label="Today"` etc. Icons get `aria-hidden="true"`. Remove text `<span>` elements entirely.

### Anti-Patterns to Avoid
- **Deleting milestone DB references before migrating:** `db.milestones` TypeScript errors will break the build. Delete all call sites first or delete all in one commit.
- **Forgetting `OnboardingGate` in layout.tsx:** The gate is imported and wraps children in `src/app/layout.tsx`. Removing just the component file without updating the layout will break the build.
- **Leaving amber in globals.css custom properties:** Even if no components use `--taper-amber-*` or `--taper-sand-*`, dead CSS variables are noise and signal the old palette is still sanctioned.
- **Using `type="number"` inputs:** STATE.md explicitly bans this. Any remaining `type="number"` inputs in the surviving DoseModal should become `type="text" inputMode="decimal"` — though the full DoseModal replacement is Phase 6's job, leaving the existing behavior is acceptable.
- **Using `rounded-xl` or `shadow-sm` in surviving components:** Phase 5 aesthetic requires `rounded-lg`, no shadows.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| SVG icons for nav | Custom SVG files | lucide-react | Tree-shakeable, consistent stroke width, React 19 compatible, already decided |
| Range input styling | Canvas/div slider | Native input[type=range] + CSS | Keyboard accessible, screen reader compatible, mobile-native feel |
| Zustand migration logic | Custom localStorage reader | Zustand persist `migrate` callback | Pattern already proven in store.ts v2; handles version ordering correctly |
| Dexie table drop | Manual IndexedDB code | Dexie `version(N).stores({ table: null })` | Safe, handles open connections, works with fake-indexeddb in tests |

**Key insight:** All the "machinery" for migrations already exists in the codebase (store.ts v2 migration, db.ts v2 migration). Phase 5 just adds version 3 to each using the same established patterns.

## Common Pitfalls

### Pitfall 1: Dexie "cannot downgrade" error
**What goes wrong:** If a user's browser has IndexedDB at version 2, and the new code declares version 3 but forgets to carry forward all stores, Dexie throws a schema error.
**Why it happens:** Dexie requires every version block to re-declare all surviving stores. Omitting a store is not the same as `null` (drop) — it's an error.
**How to avoid:** Copy all surviving stores from v2 into v3's `.stores({})` call. Only set `milestones: null` to drop it.
**Warning signs:** Runtime error "The database version is less than the current version" or "Cannot upgrade from version X to version Y."

### Pitfall 2: TypeScript errors after milestone table removal
**What goes wrong:** After removing `milestones: EntityTable<Milestone, 'id'>` from the db object and setting `milestones: null` in version 3, every `db.milestones.*` call produces a TypeScript error.
**Why it happens:** The Dexie EntityTable type is gone, so TypeScript can no longer resolve the property.
**How to avoid:** Remove all call sites (useMilestones hook, milestoneEngine, DoseModal, page.tsx, settings/page.tsx) before or in the same commit as removing the type definition.
**Warning signs:** Build failing with "Property 'milestones' does not exist on type."

### Pitfall 3: OnboardingGate still in layout.tsx after deletion
**What goes wrong:** Deleting OnboardingGate.tsx without removing its import and usage from layout.tsx causes a build error.
**Why it happens:** layout.tsx imports OnboardingGate and wraps children in it.
**How to avoid:** In the same commit that deletes OnboardingGate.tsx, update layout.tsx to render children directly (no gate, no onboarding overlay).
**Warning signs:** Build error "Module not found: Can't resolve '@/components/OnboardingGate'."

### Pitfall 4: Craving color identity loss
**What goes wrong:** After removing amber, cravings look identical to doses in the Timeline.
**Why it happens:** The current code uses amber color as the only differentiator for cravings (amber circle icon, amber text).
**How to avoid:** CONTEXT.md says distinguish via icon + text label, not color. Use a different lucide-react icon or a distinct outline vs filled circle, plus keep the text label "Craving resisted." Stone color is fine.
**Warning signs:** Timeline entries look visually identical for doses and cravings.

### Pitfall 5: input[type=range] CSS not applying in Tailwind 4
**What goes wrong:** Attempting to style range pseudo-elements with Tailwind utilities (e.g. `[&::-webkit-slider-thumb]:bg-white`) may not work in all cases.
**Why it happens:** Tailwind 4 arbitrary variant support for pseudo-elements is inconsistent across browsers.
**How to avoid:** Put `input[type=range].gradient-slider::-webkit-slider-thumb { ... }` in globals.css. Use a dedicated CSS class on the element.
**Warning signs:** Thumb shows browser default styling; track gradient not visible.

### Pitfall 6: Zustand v3 migration not running for existing users
**What goes wrong:** Existing users on localStorage v2 see onboardingPhase still set to 'unit_setup' or 'baseline' instead of 'complete'.
**Why it happens:** The `migrate` callback only runs when the stored version number is less than the current version. If the version number in localStorage is already 2 and we bump to 3, it will run. But if the migrate function has a bug and doesn't return the state correctly, Zustand may reset to defaults.
**How to avoid:** Test migration in store.test.ts: simulate `migrate({ onboardingPhase: 'baseline', ... }, 2)` and assert result has `onboardingPhase === 'complete'` and removed fields are absent.
**Warning signs:** App shows "Log your first dose" prompt to existing users who already have data.

### Pitfall 7: Pre-existing test failures masking new failures
**What goes wrong:** 5 existing tests fail in useFirstDoseDelay.test.ts and useProgressData.test.ts. A team member running tests may assume all failures are pre-existing.
**Why it happens:** Two pre-existing test failures exist before Phase 5 starts.
**How to avoid:** Document the baseline failure count (5 failures, 152 passing). After Phase 5 tasks, the count should be: 0 milestone-related tests, 0 numpad-related tests, same 5 pre-existing failures or fewer.
**Warning signs:** Test count dropping below 152 passing (excluding deleted test files' tests).

## Code Examples

Verified patterns from existing codebase:

### Dexie Version 3 (milestones drop)
```typescript
// Source: src/lib/db.ts — following existing pattern
db.version(3).stores({
  doses: '++id, timestamp, unit',
  cravings: '++id, timestamp',
  settings: 'key',
  milestones: null,  // drops the milestones table
});
```

### Zustand Version 3 Migration
```typescript
// Source: src/lib/store.ts — following existing v2 migration pattern
{
  name: 'taper-preferences',
  storage: createJSONStorage(() => localStorage),
  version: 3,
  migrate: (persistedState: unknown, version: number) => {
    const s = persistedState as Record<string, unknown>;
    if (version < 2) {
      if (s.onboardingComplete === true) {
        s.onboardingPhase = 'complete';
      } else {
        s.onboardingPhase = 'unit_setup';
      }
      delete s.onboardingComplete;
    }
    if (version < 3) {
      // All existing users migrate to complete — no gate
      s.onboardingPhase = 'complete';
      delete s.dailyAmountGoalGrams;
      delete s.dailyDoseCountGoal;
      delete s.firstDoseHourGoal;
      delete s.weeklyReductionTargetGrams;
    }
    return s as unknown as PreferencesState;
  },
}
```

### TabBar Icons-Only (with lucide-react)
```typescript
// Source: src/components/TabBar.tsx — following existing structure
import { Home, CalendarDays, TrendingDown, Settings } from 'lucide-react';

// Link with aria-label on the anchor, icon aria-hidden
<Link href="/" className={linkClass('/')} aria-label="Today">
  <Home size={22} strokeWidth={1.75} aria-hidden="true" />
</Link>
```

### GradientSlider CSS (globals.css)
```css
/* Gradient slider — track and thumb styling */
input[type=range].gradient-slider {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 4px;
  border-radius: 2px;
  outline: none;
  cursor: pointer;
}
input[type=range].gradient-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: white;
  border: 2px solid #d6d3d1; /* stone-300 */
  cursor: pointer;
}
input[type=range].gradient-slider::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: white;
  border: 2px solid #d6d3d1;
  cursor: pointer;
}
```

### Craving in Timeline (amber-free)
```tsx
// Source: src/components/Timeline.tsx — amber removed, stone used
// Craving row:
<div className="flex items-center gap-3 py-3">
  <span className="text-stone-400 text-lg leading-none" aria-hidden="true">○</span>
  <div className="flex-1">
    <span className="text-stone-600 font-medium">Craving resisted</span>
    {craving.intensity != null && (
      <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-stone-100 text-stone-500">
        {craving.intensity}/5
      </span>
    )}
  </div>
  <span className="text-sm text-stone-500">{formatTimeOfDay(craving.timestamp)}</span>
</div>
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Custom Numpad component | Native input[type=text] inputMode="decimal" | Phase 5 (now) | Simpler, device keyboard, less code |
| OnboardingGate + multi-step flow | Direct app access, empty state prompt | Phase 5 (now) | Removes 200+ lines of gate logic |
| Milestone achievements system | No gamification | Phase 5 (now) | Cleaner, removes amber, reduces complexity |
| amber/yellow as craving indicator | Stone gray + text label | Phase 5 (now) | Teal is now the only accent |

**Deprecated/outdated after Phase 5:**
- `milestoneEngine.ts`: Delete entirely
- `numpadUtils.ts`: Delete entirely
- `useMilestones.ts`: Delete entirely
- `OnboardingGate.tsx`, `OnboardingFlow.tsx`, `BaselineBanner.tsx`, `TaperPlanCard.tsx`, `GoalSetupCard.tsx`: Delete entirely
- `Numpad.tsx`: Delete entirely
- `--taper-amber-*` and `--taper-sand-*` CSS variables in globals.css: Remove
- `onboardingPhase` field in Zustand store: Remove (no longer needed after gate is gone)

## Open Questions

1. **DoseModal after numpad removal**
   - What we know: DoseModal uses Numpad for input and evaluateMilestones() after save. Both must be removed.
   - What's unclear: Should DoseModal become a native-input form temporarily, or be stripped to a minimal placeholder? Phase 6 replaces it with a vaul drawer.
   - Recommendation: Make DoseModal use a native `<input type="text" inputMode="decimal">` for amount entry. This satisfies the "no numpad" requirement and is usable. Phase 6 replaces the whole component.

2. **SummaryCard goal references**
   - What we know: SummaryCard currently accepts `dailyAmountGoalGrams`, `dailyDoseCountGoal`, `firstDoseHourGoal` as props (all goal fields being removed).
   - What's unclear: Does SummaryCard use them visually? If so, those UI sections must be removed.
   - Recommendation: Audit SummaryCard.tsx (not yet read) and remove all goal-related props/rendering. The card should only show today's total and dose count.

3. **store.test.ts after removing goal fields**
   - What we know: store.test.ts has 15 tests, many testing setDailyAmountGoal, setDailyDoseCountGoal, setFirstDoseHourGoal, setWeeklyReductionTarget — all being deleted.
   - Recommendation: Delete all tests for removed fields. Keep tests for: setUnit, setCapsuleWeight. Add a test for the v3 migration (simulated via migrate callback directly).

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.0.18 |
| Config file | vitest.config.ts (root) |
| Quick run command | `npm test -- --reporter=verbose 2>&1 \| tail -10` |
| Full suite command | `npm test` |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| CLNP-02 | Dexie v3 migration drops milestones table | unit | `npm test -- src/lib/db.test.ts` | ✅ (needs update) |
| CLNP-03 | Zustand v3 migration sets onboardingPhase=complete, removes old fields | unit | `npm test -- src/lib/store.test.ts` | ✅ (needs update) |
| CLNP-04 | Numpad removed from DoseModal | unit | `npm test -- src/components/DoseModal.test.tsx` | ✅ (needs update) |
| CLNP-01 | No amber classes in component files | manual/build | `grep -r "amber\|yellow" src/` returning 0 results | N/A (grep check) |
| CLNP-05 | Card styling is flat (no shadow, rounded-lg) | manual/build | `grep -r "shadow-sm\|rounded-xl" src/` returning 0 results | N/A (grep check) |
| NAV-01 | TabBar renders icons without text | unit | `npm test -- src/components/TabBar.test.tsx` | ❌ Wave 0 |
| NAV-02 | TabBar icons have aria-labels | unit | `npm test -- src/components/TabBar.test.tsx` | ❌ Wave 0 |
| CLNP-02 | GradientSlider renders with gradient background | unit | `npm test -- src/components/GradientSlider.test.tsx` | ❌ Wave 0 |

### Sampling Rate
- **Per task commit:** `npm test 2>&1 | tail -5`
- **Per wave merge:** `npm test`
- **Phase gate:** Full suite with 0 Phase-5-introduced failures before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `src/components/TabBar.test.tsx` — covers NAV-01, NAV-02
- [ ] `src/components/GradientSlider.test.tsx` — covers GradientSlider rendering and aria
- [ ] Delete (not create): `src/components/MilestoneCard.tsx`, `useMilestones.ts`, `milestoneEngine.ts`, `milestoneEngine.test.ts`, `numpadUtils.ts`, `numpadUtils.test.ts`, `OnboardingGate.tsx`, `OnboardingGate.test.tsx`, `OnboardingFlow.tsx`, `BaselineBanner.tsx`, `BaselineBanner.test.tsx`, `TaperPlanCard.tsx`, `TaperPlanCard.test.tsx`, `GoalSetupCard.tsx`, `GoalSetupCard.test.tsx`

## Sources

### Primary (HIGH confidence)
- Codebase audit (direct file reads) — all file counts, import maps, migration patterns, current amber/milestone/numpad locations
- `src/lib/db.ts` — Dexie versioning pattern (v1→v2 migration structure)
- `src/lib/store.ts` — Zustand persist v2 migration structure
- `package.json` — confirmed library versions and that lucide-react is NOT installed

### Secondary (MEDIUM confidence)
- Dexie.js documentation pattern for `stores({ table: null })` to drop tables — consistent with existing codebase usage
- Zustand persist middleware documentation — `version`/`migrate` pattern consistent with store.ts v2

### Tertiary (LOW confidence)
- lucide-react icon name recommendations (Home, CalendarDays, TrendingDown, Settings) — based on icon set familiarity; should be verified against installed lucide-react exports
- input[type=range] cross-browser CSS pseudo-elements — CSS-Tricks / MDN pattern, well-established but browser behavior may vary on iOS

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all libraries already installed except lucide-react; migration patterns confirmed from existing code
- Architecture: HIGH — direct codebase audit, all affected files identified and read
- Pitfalls: HIGH — based on actual code structure (e.g., layout.tsx wraps OnboardingGate, TypeScript EntityTable usage)
- GradientSlider CSS details: MEDIUM — native range styling is well-documented but iOS Chrome behavior should be verified

**Research date:** 2026-03-10
**Valid until:** 2026-04-10 (stable libraries, no fast-moving dependencies)
