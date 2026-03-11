---
phase: 07-today-history-and-entry-list
plan: 02
subsystem: ui
tags: [react, nextjs, zustand, dexie, tailwind]

# Dependency graph
requires:
  - phase: 07-01
    provides: EntryCard, EntryEditForm, useDayEntries, entryUtils — accordion entry display with edit/delete

provides:
  - SummaryCard with tap-to-toggle unit display (totalGrams-based, persists via Zustand)
  - Today page with EntryCard list replacing Timeline (newest-first, accordion expand)
  - History page with inline DayEntriesSection below calendar (no route navigation)
  - CalendarGrid with selectedDay highlight (teal-600 fill)
  - /history/[date] route deleted
  - Timeline.tsx deleted

affects: [future ui phases, any feature that reads SummaryCard or CalendarGrid props]

# Tech tracking
tech-stack:
  added: []
  patterns: [canonical totalGrams for all display math, inline section pattern for calendar+entries]

key-files:
  created: []
  modified:
    - src/components/SummaryCard.tsx
    - src/components/CalendarGrid.tsx
    - src/app/page.tsx
    - src/app/history/page.tsx
    - src/lib/entryUtils.tsx
  deleted:
    - src/app/history/[date]/page.tsx
    - src/components/Timeline.tsx

key-decisions:
  - "entryUtils.tsx (not .ts) — file contains JSX, esbuild requires .tsx extension"
  - "History page DayEntriesSection is a local component, not a separate file — co-located with its only consumer"
  - "CalendarGrid dot indicator turns white when day is selected (opacity-70) for contrast"

patterns-established:
  - "SummaryCard pattern: accept canonical totalGrams + capsuleWeight, compute displayTotal internally — never pass pre-converted totalAmount"
  - "History inline pattern: state-managed selectedDate drives DayEntriesSection, no router.push"

requirements-completed: [TDAY-05, TDAY-06, TDAY-07, TDAY-08, HIST-03, HIST-04]

# Metrics
duration: 4min
completed: 2026-03-11
---

# Phase 07 Plan 02: EntryCard Integration and History Inline Summary

**EntryCard wired into Today and History pages; SummaryCard tap-to-toggle grams/capsules; History converted to inline entry display below calendar; /history/[date] route and Timeline.tsx deleted**

## Performance

- **Duration:** ~4 min
- **Started:** 2026-03-11T18:13:00Z
- **Completed:** 2026-03-11T18:17:12Z
- **Tasks:** 2
- **Files modified:** 7 (5 modified, 2 deleted)

## Accomplishments
- SummaryCard now accepts `totalGrams`/`capsuleWeight`/`onToggleUnit` props; tap on total toggles grams/capsules and persists to Zustand
- Today page replaces Timeline with EntryCard list sorted newest-first with accordion expand/collapse
- History page shows entries inline below calendar in a `DayEntriesSection` local component; today is pre-selected on load
- CalendarGrid gains optional `selectedDay` prop with teal-600 fill highlight; today ring only shows when not selected
- /history/[date] route and Timeline.tsx completely removed — no dead imports remain

## Task Commits

Each task was committed atomically:

1. **Task 1: Update SummaryCard with tap-to-toggle and rework Today page** - `f6b1c66` (feat)
2. **Task 2: History inline entries, CalendarGrid selectedDay, and cleanup** - `7401239` (feat)

**Plan metadata:** (docs commit follows)

## Files Created/Modified
- `src/components/SummaryCard.tsx` - Changed props to totalGrams/capsuleWeight/onToggleUnit; wraps total in button
- `src/app/page.tsx` - Replaced Timeline import with EntryCard list; updated SummaryCard props
- `src/components/CalendarGrid.tsx` - Added selectedDay prop with teal-600 fill highlight
- `src/app/history/page.tsx` - Replaced router.push with inline DayEntriesSection; today pre-selected
- `src/lib/entryUtils.tsx` - Renamed from .ts to .tsx (JSX content requires .tsx extension)
- `src/app/history/[date]/page.tsx` - DELETED (route removed)
- `src/components/Timeline.tsx` - DELETED (replaced by EntryCard list)

## Decisions Made
- `entryUtils.tsx` renamed from `.ts` — JSX in a `.ts` file causes esbuild transform failure; renaming to `.tsx` fixes it without changing any import paths (module resolution is extension-agnostic)
- `DayEntriesSection` kept as a local component in `history/page.tsx` — only used in one place, no benefit to a separate file
- CalendarGrid dot turns white with `opacity-70` when selected for visual contrast against teal background

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Renamed src/lib/entryUtils.ts to src/lib/entryUtils.tsx**
- **Found during:** Task 1 (first test run)
- **Issue:** entryUtils.ts contained JSX (`<span>` elements in renderMoodBadge/renderIntensityBadge) but had a `.ts` extension; esbuild failed with "Expected '>' but found 'className'"
- **Fix:** Renamed file to `entryUtils.tsx`; no import changes needed (Next.js module resolution is extension-transparent)
- **Files modified:** src/lib/entryUtils.tsx (was .ts)
- **Verification:** pnpm test passes 126/126 after rename
- **Committed in:** f6b1c66 (Task 1 commit)

---

**Total deviations:** 1 auto-fixed (Rule 1 - Bug)
**Impact on plan:** Fix was necessary for tests to pass. No scope creep.

## Issues Encountered
None beyond the auto-fixed bug above.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Phase 7 all requirements complete (TDAY-05 through HIST-04)
- Today page: EntryCard list with accordion edit, tap-to-toggle units
- History page: inline entry display, calendar selection, today pre-selected
- Ready for Phase 8

---
*Phase: 07-today-history-and-entry-list*
*Completed: 2026-03-11*
