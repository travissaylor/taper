---
phase: 05-cleanup-and-primitives
plan: "02"
subsystem: ui
tags: [lucide-react, tailwind, accessibility, design-system]

# Dependency graph
requires:
  - phase: 05-cleanup-and-primitives
    provides: Database/store migrations from 05-01 that cleared milestones/numpad cruft
provides:
  - Icons-only bottom navigation with aria-labels using lucide-react
  - Amber/yellow-free color palette (stone grays + teal only)
  - Flat card styling (rounded-lg, no shadows)
affects: [06-drawer-input, 07-taper-plan, 08-polish]

# Tech tracking
tech-stack:
  added: [lucide-react 0.577.0]
  patterns:
    - Teal-only accent color — stone grays for all neutral/secondary content
    - rounded-lg everywhere for cards and interactive elements (not rounded-xl/2xl)
    - No shadow utilities — borders provide visual separation
    - Icons with aria-label on parent Link for screen reader accessibility

key-files:
  created: []
  modified:
    - src/components/TabBar.tsx
    - src/components/Timeline.tsx
    - src/components/CravingToast.tsx
    - src/components/EntryEditForm.tsx
    - src/components/DoseModal.tsx
    - src/components/ErrorBoundary.tsx
    - src/components/InsightCard.tsx
    - src/components/ResistanceCard.tsx
    - src/components/ConsumptionChart.tsx
    - src/components/DoseDelayChart.tsx
    - src/app/page.tsx
    - src/app/history/[date]/page.tsx
    - src/app/settings/page.tsx
    - src/app/globals.css

key-decisions:
  - "Craving entries use stone-400/stone-600 (icon + text) instead of amber — distinguished by open circle icon and label, not color"
  - "Okay mood tag uses stone-500 active state instead of amber-500"
  - "Removed check-draw, glow-pulse, progress-shine keyframe animations from globals.css — no longer used after milestones removal"
  - "pnpm used for package management (npm install fails on this project)"

patterns-established:
  - "Icon-only nav: aria-label on Link, aria-hidden on SVG icon"
  - "Stone-gray neutrals: stone-400 for secondary icons, stone-600 for secondary text"
  - "Card shape: rounded-lg + border border-stone-200, no shadow"

requirements-completed: [CLNP-01, CLNP-05, NAV-01, NAV-02]

# Metrics
duration: 10min
completed: 2026-03-11
---

# Phase 5 Plan 02: Visual Cleanup — Amber Removal and Flat Cards Summary

**lucide-react icons-only bottom nav with aria-labels; all amber/yellow removed in favor of stone grays; rounded-lg flat cards with no shadows across all components**

## Performance

- **Duration:** ~10 min
- **Started:** 2026-03-11T01:16:08Z
- **Completed:** 2026-03-11T01:20:24Z
- **Tasks:** 2
- **Files modified:** 15

## Accomplishments

- Installed lucide-react and converted TabBar from unicode symbols + text labels to icon-only navigation (Home, CalendarDays, TrendingDown, Settings) with aria-labels on each Link
- Replaced all amber/yellow Tailwind classes with stone equivalents across 13 component and page files — craving entries, okay mood tags, intensity selectors
- Removed `--taper-amber-*` and `--taper-sand-*` CSS variables plus 3 unused keyframe animations from globals.css
- Flattened all card styling: `rounded-xl`/`rounded-2xl` → `rounded-lg`, removed all `shadow-sm`/`shadow-lg`

## Task Commits

1. **Task 1: Install lucide-react, update TabBar to icons-only** - `acdad53` (feat)
2. **Task 2: Remove amber/yellow colors and flatten card styling** - `f3d40fc` (feat)

## Files Created/Modified

- `src/components/TabBar.tsx` - Now imports lucide-react icons; icons-only with aria-labels on Links
- `src/components/Timeline.tsx` - Craving entries use stone-400/stone-600, okay mood uses stone-100/stone-600
- `src/components/EntryEditForm.tsx` - Okay mood tag and intensity buttons use stone-500; container rounded-lg
- `src/components/DoseModal.tsx` - Confirm button and toast overlay use rounded-lg, no shadow-lg
- `src/components/ErrorBoundary.tsx` - Card and button use rounded-lg, no shadow-sm
- `src/components/InsightCard.tsx` - rounded-lg (was rounded-2xl)
- `src/components/ResistanceCard.tsx` - rounded-lg (was rounded-2xl)
- `src/components/CravingToast.tsx` - No shadow-lg on container
- `src/components/ConsumptionChart.tsx` - Tooltip no shadow-sm
- `src/components/DoseDelayChart.tsx` - Tooltip no shadow-sm
- `src/app/page.tsx` - All rounded-xl → rounded-lg
- `src/app/history/[date]/page.tsx` - rounded-xl → rounded-lg; amber craving colors → stone
- `src/app/settings/page.tsx` - All rounded-xl → rounded-lg
- `src/app/globals.css` - Removed amber/sand CSS variables; removed unused keyframes

## Decisions Made

- Craving entries are visually distinguished by open circle icon + "Craving resisted" label, not by amber color — uses stone-400 for icon, stone-600 for text
- pnpm is the package manager for this project (`npm install` fails due to pnpm symlinks in node_modules)
- Removed 3 dead keyframe animations (check-draw, glow-pulse, progress-shine) — leftover from milestone feature that was removed in 05-01

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

- `npm install lucide-react` failed due to pnpm symlinks in node_modules (npm arborist error). Used `pnpm add lucide-react` instead — resolved immediately.
- 5 pre-existing test failures in useFirstDoseDelay and useProgressData hooks confirmed pre-existing before this plan's changes (verified via git stash). Not caused by this plan.

## Next Phase Readiness

- Visual foundation complete: teal accent only, stone grays, flat cards, icon nav
- Ready for Phase 5 Plan 3 (GradientSlider primitive) and Phase 6 (drawer input)
- No blockers from this plan

---
*Phase: 05-cleanup-and-primitives*
*Completed: 2026-03-11*
