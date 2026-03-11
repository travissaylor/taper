# Project Research Summary

**Project:** Taper — private kratom reduction tracker (v1.1 refactor)
**Domain:** Local-first mobile health/wellness PWA
**Researched:** 2026-03-10
**Confidence:** HIGH

## Executive Summary

The v1.1 refactor is a focused UX modernization of an existing, working codebase. The core data layer (Dexie + Zustand + Recharts on Next.js 16 / React 19) is validated and stays unchanged. The work is primarily component replacement: a full-screen modal becomes a bottom drawer, a custom numpad becomes device keyboard input, three-value mood toggles become gradient sliders, and read-only entry lists become shared editable components. Only two net-new libraries are justified — `vaul` for the bottom drawer and `lucide-react` for icons — and everything else is implemented with the existing stack.

The recommended approach is to build bottom-up: primitive components first (GradientSlider, TabBar icons), then the drawer shells (DoseDrawer, CravingDrawer), then the data model changes (Dexie v3 migration, Zustand v3 migration, taperCalc extension), then the composite components (EntryList, TaperPlanChart), and finally page-level integration. This ordering is enforced by real dependency chains: the drawer must exist before form content can be added to it, and the taper plan data model must be defined before the actual-vs-plan chart can be built.

The single highest-risk area is iOS Safari keyboard behavior. When a native keyboard opens inside a `fixed`-position drawer, the confirm button is reliably buried behind the keyboard unless the layout is anchored to `visualViewport` height rather than `100vh`. This is not theoretical — it is the most common failure mode for this exact pattern and must be tested on a physical iOS device before any other drawer work is considered done. The second risk tier covers data migrations: Dexie and Zustand both require explicit version increments with migration functions, and the sequence of deletions (remove call sites, build, delete files, test) must be followed exactly to avoid runtime crashes on existing users' devices.

## Key Findings

### Recommended Stack

The existing stack requires only two additions. All other v1.1 features are achievable with what is already installed. For the full stack detail see `.planning/research/STACK.md`.

**New libraries to add:**
- `vaul ^1.1.2`: Bottom drawer with gesture dismiss — the only React bottom-sheet library that handles iOS Safari keyboard elevation correctly via the Visual Viewport API. React 19 peer dep confirmed in v1.1.2. Install with `pnpm add vaul`.
- `lucide-react ^0.577.0`: Tree-shaken SVG icon set. Includes `pill`, `calendar-days`, `chart-line`, `settings-2` which map directly to the four nav destinations. Install with `pnpm add lucide-react`.

**Features delivered without new libraries:**
- Numeric device keyboard: native `<input type="text" inputMode="decimal">` — no library adds value here
- Gradient mood/intensity slider: native `<input type="range">` + CSS `linear-gradient` — approximately 20 lines of TSX
- Taper plan chart: existing Recharts `ComposedChart` with two `Line` components — zero new dependencies

### Expected Features

For the full feature analysis and UX pattern detail see `.planning/research/FEATURES.md`.

**Must have for v1.1 launch (table stakes):**
- Bottom drawer (vaul) with keyboard avoidance — gates all entry flows
- Device keyboard dose entry (`inputMode="decimal"`) — replaces custom numpad
- GradientSlider component for mood (dose entry) and intensity (craving entry) — both optional fields
- Taper plan data model + upfront onboarding (current dose + weekly reduction %) — replaces baseline gate
- Today page: summary cards + g/caps toggle + "days until done" + EntryList below summary
- History page: CalendarGrid + inline EntryList for selected day (no sub-route navigation)
- Taper plan visualization on Progress page: actual vs plan dual-line chart with future projection
- Icons-only nav (4 destinations, `aria-label` on each, first-session labels)
- Remove: custom numpad, baseline gate, milestones feature

**Should have (competitive differentiators, v1.1 post-validation):**
- Swipe-to-reveal delete on entry list items (tap-to-edit is sufficient for initial launch)
- "Ahead of pace" annotation on taper chart
- Horizontal scroll for long taper charts (only relevant for plans > 3 months)

**Defer to v2+:**
- Withdrawal symptom tracker (separate product surface)
- Journal / trigger prompts (high design investment)
- Local data export (low priority until requested)

**Anti-features to avoid outright:**
- Backdrop-tap auto-dismiss on entry drawers (causes data loss — confirmed by NNGroup)
- Streak / sobriety counters (documented driver of recovery app abandonment)
- Mandatory mood/intensity fields (every required field beyond amount is a logging barrier)
- Sheet stacking (sheets over sheets destroy navigation clarity)
- Milestones / achievements (binary win/loss framing in a reduction context)

### Architecture Approach

The architecture is a component-by-component replacement within the existing Next.js App Router structure. No routing changes, no new data-fetching patterns, no new state management layers. The core patterns — `useLiveQuery` for reactive Dexie reads, Zustand for preferences, `useHasMounted` for SSR guards — are preserved exactly. The primary structural changes are: (1) `DoseModal` (full-screen overlay) is replaced by `DoseDrawer` (bottom sheet via vaul), (2) `Timeline` (read-only Today entries) is replaced by `EntryList` (shared editable component used by both Today and History), and (3) the taper plan is promoted from a scalar preference to a first-class data model with start date and start dose. For the full component inventory and build-order dependency map see `.planning/research/ARCHITECTURE.md`.

**Major new components and their responsibilities:**

1. `GradientSlider` (Level 0) — pure presentational, no DB/store deps; builds first; shared by DoseDrawer, CravingDrawer, EntryEditForm
2. `DoseDrawer` / `CravingDrawer` (Level 1) — vaul-based bottom sheets with keyboard avoidance; replace DoseModal and immediate-write craving log
3. `EntryList` (Level 3) — shared editable entry display; replaces Timeline; used by Today (read-only) and History (editable)
4. `TaperPlanChart` (Level 3) — Recharts ComposedChart with actual vs plan dual-line series; depends on `projectDailyTarget()` pure function
5. Page integration (Level 4) — wire DoseDrawer, CravingDrawer, EntryList, TaperPlanChart into app/page.tsx, history/page.tsx, progress/page.tsx

**Data model changes (Level 2):**
- Dexie v3: drop `milestones` table (`milestones: null`)
- Zustand v3: add `taperStartDate`, `taperStartGrams`, `weeklyReductionPct`; migrate all existing `onboardingPhase` values to `'complete'`
- `taperCalc.ts`: add pure function `projectDailyTarget(startGrams, startDate, reductionPct, targetDate)`

### Critical Pitfalls

For the full pitfall catalog with recovery costs and a "looks done but isn't" verification checklist see `.planning/research/PITFALLS.md`.

1. **Device keyboard buries confirm button on iOS** — Use `visualViewport` resize listener or `dvh` units (Safari 16+) to anchor the drawer height. The confirm button must use sticky bottom positioning tracked to visual viewport height, not `100vh`. Test on a physical iPhone before declaring the drawer done. This is fatal to the logging flow and will silently appear fine in DevTools.

2. **`input type="number"` locale and iOS bugs** — Never use `type="number"`. Use `type="text" inputMode="decimal" pattern="[0-9]*\.?[0-9]*"`. On German/French iPhones, `type="number"` silently returns empty string for values with comma separators. Always normalize commas to periods before `parseFloat()`.

3. **Dexie schema not migrated when dropping milestones table** — Must add `db.version(3).stores({ milestones: null })`. Existing users' databases are at version 2; without an explicit increment, the table is not dropped and runtime errors follow when `milestoneEngine` call sites are deleted. Code deletion and DB migration must ship in the same commit.

4. **Zustand store version not bumped after `onboardingPhase` enum change** — Must increment store from `version: 2` to `version: 3` AND add a `migrate()` branch that sets `onboardingPhase: 'complete'` for all existing users. Without the migration, users with stale phase values (`'baseline'`, `'goal_setup'`) will experience undefined behavior.

5. **Dangling references after feature deletion cause runtime crashes** — Delete features in strict order: (1) remove all call sites, (2) run `pnpm build` to confirm zero TS errors, (3) delete source files, (4) delete test files, (5) run `pnpm build && pnpm test`. Skipping the call-site-first order causes crashes that may be masked by hot reload during development and only surface for users in production.

## Implications for Roadmap

Based on research, the dependency graph is unambiguous: drawer before form content, data model before visualization, migrations before deletions. The following phase structure follows from those constraints.

### Phase 1: Foundation — Primitive Components and Dead Code Removal
**Rationale:** GradientSlider and TabBar have no dependencies on anything else in the refactor. They can be built and tested in isolation. Deleting dead features (milestones, numpad call sites) clears the codebase before new components are added. The Dexie and Zustand migrations must be in place before any code that depends on the new schema or removed features ships.
**Delivers:** GradientSlider component, icons-only TabBar, Dexie v3 migration (milestones dropped), Zustand v3 migration (taper plan fields added, phase enum simplified), `milestoneEngine` / `MilestoneCard` / `BaselineBanner` / `Numpad` deleted
**Features addressed:** Icons-only nav, milestones removal, baseline gate removal (migration only — UI changes come in Phase 4)
**Pitfalls addressed:** Dangling references (delete call sites before files), Dexie version increment, Zustand version bump

### Phase 2: Dose and Craving Logging Drawers
**Rationale:** The bottom drawer is the foundation for all entry flows. It must be built and iOS-verified before any form content is added. GradientSlider (Phase 1) must be complete first so it can be dropped into the drawer.
**Delivers:** DoseDrawer (vaul, device keyboard, mood slider), CravingDrawer (vaul, intensity slider), Numpad deleted
**Features addressed:** Bottom drawer with keyboard avoidance, device keyboard dose entry, GradientSlider for mood and intensity
**Stack used:** `vaul ^1.1.2`, `lucide-react ^0.577.0` (close icon), native `inputMode="decimal"`
**Pitfalls addressed:** Keyboard buries confirm button (test on physical iPhone), `type="number"` locale bugs, drawer scroll/dismiss gesture conflict, mood slider accessibility (aria-label, 44px thumb)

### Phase 3: Shared Entry List and History Rework
**Rationale:** `EntryList` depends on `DoseDrawer`/`CravingDrawer` for its edit action (opens drawer pre-filled). History page rework depends on `EntryList`.
**Delivers:** `EntryList` shared component (replaces Timeline), History page inline entries below calendar (replaces sub-route navigation), Today page wired to EntryList
**Features addressed:** Inline-editable entry list, shared Today/History entry display, tap-to-edit via drawer, History inline entries
**Pitfalls addressed:** History entries off-screen (scroll-into-view after day select, loading skeleton)

### Phase 4: Taper Plan Data Model and Onboarding Simplification
**Rationale:** The taper plan visualization (Phase 5) cannot be built until the plan data model is defined and persisted. Onboarding simplification and the new `projectDailyTarget()` pure function are the prerequisite.
**Delivers:** Simplified 2-step onboarding (unit + goal, no baseline week), `taperStartDate`/`taperStartGrams`/`weeklyReductionPct` stored in Zustand v3, `projectDailyTarget()` pure function in `taperCalc.ts`, `OnboardingFlow` simplified, `BaselineBanner` fully removed from render paths, "days until done" on Today SummaryCard
**Features addressed:** Taper plan as first-class data, upfront onboarding without baseline gate, "days until done" derived stat
**Pitfalls addressed:** `onboardingPhase` migration to `'complete'` for existing users (Zustand v3 schema set up in Phase 1; this phase populates the new fields and updates the UI), storing taper plan without a start date

### Phase 5: Taper Plan Visualization
**Rationale:** Requires taper plan data model (Phase 4) and existing Recharts installation. Last phase because it is the highest implementation complexity and has no downstream dependencies within v1.1.
**Delivers:** `TaperPlanChart` component (actual vs plan dual-line chart, future projection, today reference line, "days until done" annotation), Progress page updated to include TaperPlanChart
**Features addressed:** Taper plan timeline visualization, actual vs plan comparison, projection to target floor
**Stack used:** Existing Recharts `ComposedChart` — no new dependencies
**Pitfalls addressed:** Storing taper plan without a start date (already solved in Phase 4)

### Phase Ordering Rationale

- Phase 1 first because it has no inbound dependencies and clears dead code that would otherwise pollute every subsequent PR
- Phase 2 before Phase 3 because EntryList's edit action opens the drawer — the drawer must exist and be stable before EntryList is built
- Phase 3 before Phase 4 because Today page integration (Phase 3) and onboarding changes (Phase 4) both touch `app/page.tsx` — keeping them separate avoids merge conflicts
- Phase 4 before Phase 5 because `TaperPlanChart` cannot render anything meaningful without `taperStartDate` and `taperStartGrams`

### Research Flags

Phase that may benefit from a brief targeted spike before detailed task breakdown:
- **Phase 2:** The iOS keyboard avoidance interaction between vaul and `visualViewport` is the one area where research identified a known open bug (vaul issue #619) with multiple competing workarounds but no single canonical solution confirmed for all iOS versions. A 30-minute hands-on spike with `dvh` vs `visualViewport` listener on a real device before writing detailed tasks will save rework.

Phases with well-documented patterns — skip additional research during planning:
- **Phase 1:** Pure CSS component + standard Dexie/Zustand migration patterns; both are well-documented in official docs
- **Phase 3:** EntryList is a standard list component; History inline entries is a standard `useState` + `scrollIntoView` pattern
- **Phase 4:** Onboarding simplification and Zustand field additions follow the existing migration pattern established in Phase 1
- **Phase 5:** Recharts ComposedChart dual-line is documented in official Recharts API; `projectDailyTarget` is pure arithmetic

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | All library versions confirmed via npm and GitHub releases; React 19 peer dep for vaul confirmed in v1.1.2 release notes; no guesswork |
| Features | HIGH (UX patterns); MEDIUM (taper visualization) | UX patterns verified against NNGroup, Material Design 3, LogRocket; no direct competitor matches the dual-line taper chart — pattern is reasonable but unvalidated against user behavior |
| Architecture | HIGH | Based on direct codebase inspection of all relevant source files; no assumptions about what exists |
| Pitfalls | HIGH (technical); MEDIUM (UX) | Technical pitfalls confirmed against codebase and official Dexie/Zustand documentation; UX pitfalls based on community patterns from analogous apps |

**Overall confidence:** HIGH

### Gaps to Address

- **vaul + iOS keyboard confirmed workaround:** Research confirms the bug exists (vaul issue #619) and three mitigation approaches, but the definitive solution for the project's specific drawer structure (`dvh` vs `visualViewport` listener vs `paddingBottom: env(keyboard-inset-height)`) should be validated on a physical device in Phase 2 before detailed task breakdown.

- **GradientSlider Firefox cross-browser parity:** Tailwind v4 arbitrary values for `[&::-moz-range-track]` are documented as working (MEDIUM confidence from community thread, not official MDN). Firefox on Android should be spot-checked during Phase 1 to confirm the CSS approach works without a fallback.

- **"Ahead of pace" annotation design:** The chart annotation for when actual dose is below the plan is a P2 feature. The specific Recharts API (`<ReferenceLine>` vs `<Label>` vs custom tooltip) is not resolved — treat as a small research task at the start of Phase 5.

## Sources

### Primary (HIGH confidence)

- [vaul GitHub releases](https://github.com/emilkowalski/vaul/releases) — v1.1.2 React 19 peer dep confirmed
- [vaul issue #619](https://github.com/emilkowalski/vaul/issues/619) — iOS keyboard elevation bug documented
- [lucide-react npm](https://www.npmjs.com/package/lucide-react) — v0.577.0, 10,675 dependents
- [Recharts ComposedChart API](https://recharts.github.io/en-US/api/ComposedChart/) — dual-line overlay confirmed
- [MDN: inputmode](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/inputmode) — `decimal` value for numeric keyboard
- [NNGroup: Bottom Sheets UX Guidelines](https://www.nngroup.com/articles/bottom-sheet/) — dismiss behavior, data-loss risk
- [Dexie.js migration docs](https://dexie.org/docs/Tutorial/Migrating-existing-DB-to-Dexie) — `null` in `.stores()` to drop tables
- [Zustand persist middleware docs](https://zustand.docs.pmnd.rs/reference/middlewares/persist) — version + migrate pattern
- Direct codebase inspection (2026-03-10) — all architecture findings confirmed against source

### Secondary (MEDIUM confidence)

- [Tailwind CSS discussion #8748](https://github.com/tailwindlabs/tailwindcss/discussions/8748) — arbitrary value approach for range slider pseudo-elements
- [LogRocket: Bottom Sheets](https://blog.logrocket.com/ux-design/bottom-sheets-optimized-ux/) — backdrop-tap data-loss pattern
- [Material Design 3: Navigation Bar](https://m3.material.io/components/navigation-bar/guidelines) — icons-only trade-off acknowledged
- [NNGroup: Contextual Swipe](https://www.nngroup.com/articles/contextual-swipe/) — swipe-to-reveal patterns
- [W3C WAI APG: Slider pattern](https://www.w3.org/WAI/ARIA/apg/patterns/slider/examples/slider-color-viewer/) — accessible range slider
- [Smashing Magazine: Golden Rules of Mobile Navigation](https://www.smashingmagazine.com/2016/11/the-golden-rules-of-mobile-navigation-design/) — 3-5 destinations, label guidance

### Tertiary (referenced; validate during implementation)

- [saricden.com: iOS virtual keyboard fixed elements](https://saricden.com/how-to-make-fixed-elements-respect-the-virtual-keyboard-on-ios) — visualViewport workaround approach
- [DEV: Fix keyboard overlap with VisualViewport](https://dev.to/franciscomoretti/fix-mobile-keyboard-overlap-with-visualviewport-3a4a) — implementation pattern
- [ctrl.blog: input[type=number] localization](https://www.ctrl.blog/entry/html5-input-number-localization.html) — locale comma bug evidence

---
*Research completed: 2026-03-10*
*Ready for roadmap: yes*
