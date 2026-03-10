---
phase: 02-core-logging-loop
plan: 04
subsystem: ui
tags: [react, dexie, dexie-react-hooks, tailwind, vitest, testing-library]

# Dependency graph
requires:
  - phase: 02-core-logging-loop
    provides: DoseModal (plan 02), history route (plan 03), db.ts, dateUtils, store.ts, useHasMounted
  - phase: 01-foundation
    provides: Dexie schema (Dose, Craving), Zustand preferences, PWA layout
provides:
  - Today screen as root route (src/app/page.tsx)
  - useTodayStats hook aggregating today's dose/craving data
  - CravingToast component with intensity prompt and auto-dismiss
  - SummaryCard component showing total, dose count, time since last dose
  - Timeline component with interleaved dose/craving entries
affects: [03-taper-goals, 04-insights]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - useLiveQuery with startOfDay() boundary for today-only data
    - vi.useFakeTimers() must be set AFTER async DB operations (fake-indexeddb compatibility)
    - Query logic tested directly (same approach as useMonthEntries) to avoid useLiveQuery async complexity

key-files:
  created:
    - src/hooks/useTodayStats.ts
    - src/components/CravingToast.tsx
    - src/components/SummaryCard.tsx
    - src/components/Timeline.tsx
    - src/hooks/useTodayStats.test.ts
    - src/components/CravingToast.test.tsx
    - src/app/page.test.tsx
  modified:
    - src/app/page.tsx

key-decisions:
  - "vi.useFakeTimers() must be called AFTER async DB operations — fake-indexeddb hangs when fake timers intercept its internal Promise resolution"
  - "Test useTodayStats query logic directly (not via renderHook + useLiveQuery) for reliable synchronous assertions"
  - "handleLogCraving is a shared function used by both the Log Craving button and DoseModal's craving pivot"

patterns-established:
  - "Today screen pattern: SummaryCard (stats) + action buttons + Timeline, all from useTodayStats single source"
  - "Craving logging: immediate db.cravings.add, then show CravingToast for optional intensity annotation"

requirements-completed: [CRAV-01, CRAV-02, CRAV-03, TDAY-01, TDAY-02, TDAY-03, TDAY-04]

# Metrics
duration: 7min
completed: 2026-03-10
---

# Phase 02 Plan 04: Today Screen Summary

**Today screen with one-tap craving logging, live SummaryCard/Timeline, CravingToast intensity prompt, and 63 passing tests**

## Performance

- **Duration:** ~7 min
- **Started:** 2026-03-10T14:22:02Z
- **Completed:** 2026-03-10T14:29:00Z
- **Tasks:** 2
- **Files modified:** 8

## Accomplishments
- Today screen is the app home: SummaryCard shows live dose total, count, time since last; Timeline shows interleaved entries
- One-tap Log Craving: saves immediately, then CravingToast slides up with optional 1-5 intensity prompt that auto-dismisses in 3s
- Log Dose opens full-screen DoseModal; craving pivot in DoseModal closes modal and triggers craving logging
- 63 total tests pass, including 4 for useTodayStats query logic, 4 for CravingToast (including fake-timer auto-dismiss), 2 page smoke tests

## Task Commits

Each task was committed atomically:

1. **Task 1: Create useTodayStats, CravingToast, SummaryCard, Timeline** - `594126c` (feat)
2. **Task 2: Rewrite page.tsx as TodayScreen and create tests** - `5bba163` (feat)

## Files Created/Modified
- `src/hooks/useTodayStats.ts` - Live query hook: today's doses/cravings with totalGrams, totalAmount, doseCount, lastDoseTimestamp
- `src/components/CravingToast.tsx` - Slide-up intensity prompt, 3s auto-dismiss, db.cravings.update on tap
- `src/components/SummaryCard.tsx` - Total amount, dose count, time since last dose, placeholder target hint
- `src/components/Timeline.tsx` - Interleaved dose/craving list sorted newest-first, empty state text
- `src/app/page.tsx` - TodayScreen: SummaryCard + action buttons + Timeline + DoseModal/CravingToast overlays
- `src/hooks/useTodayStats.test.ts` - 4 tests for today-only aggregation query logic
- `src/components/CravingToast.test.tsx` - 4 tests: intensity buttons, DB update, onDismiss, fake-timer auto-dismiss
- `src/app/page.test.tsx` - 2 smoke tests: button presence, main element renders

## Decisions Made
- `vi.useFakeTimers()` must be called AFTER any `await db.*` operations — fake-indexeddb hangs when fake timers intercept its internal Promise machinery. Fixed by moving DB setup before `vi.useFakeTimers()` call.
- Tested useTodayStats query logic directly (not via renderHook) — same pattern established in Plan 03 for useMonthEntries, avoids useLiveQuery async complexity in tests.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed vi.useFakeTimers() causing CravingToast auto-dismiss test to hang**
- **Found during:** Task 2 (CravingToast tests)
- **Issue:** `db.cravings.add()` after `vi.useFakeTimers()` hung indefinitely — fake-indexeddb uses real timers internally; intercepting them breaks Promise resolution
- **Fix:** Moved `db.cravings.add()` before `vi.useFakeTimers()` so DB ops complete with real timers before fake timers are installed
- **Files modified:** src/components/CravingToast.test.tsx
- **Verification:** All 4 CravingToast tests pass in <250ms
- **Committed in:** 5bba163 (Task 2 commit)

---

**Total deviations:** 1 auto-fixed (1 bug in test setup)
**Impact on plan:** Required fix for correct test behavior. No scope creep.

## Issues Encountered
- fake-indexeddb + vi.useFakeTimers() conflict: fake timers cannot be active while async IndexedDB operations execute — ordering matters.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Today screen fully functional — users can log doses and cravings from the home screen
- Phase 3 (taper goals) can now read from useTodayStats for baseline week gate logic
- Phase 4 (insights/charts) can use the established data model and timeline patterns

---
*Phase: 02-core-logging-loop*
*Completed: 2026-03-10*
