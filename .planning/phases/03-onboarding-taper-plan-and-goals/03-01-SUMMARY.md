---
phase: 03-onboarding-taper-plan-and-goals
plan: "01"
subsystem: database
tags: [dexie, zustand, indexeddb, milestone-engine, taper-calc, tdd]

# Dependency graph
requires:
  - phase: 01-foundation
    provides: Dexie v1 schema (doses, cravings, settings), Zustand usePreferences store
  - phase: 02-core-logging-loop
    provides: dose/craving write patterns, fake-indexeddb test setup, vi.useFakeTimers pitfall

provides:
  - Dexie v2 schema with append-only milestones table (id string PK)
  - OnboardingPhase enum in Zustand (unit_setup | baseline | taper_plan | goal_setup | complete)
  - 4 nullable goal fields in Zustand (dailyAmountGoalGrams, dailyDoseCountGoal, firstDoseHourGoal, weeklyReductionTargetGrams)
  - Zustand persist v2 migration from onboardingComplete boolean
  - computeTaperPlan() pure function for 10% weekly reduction
  - evaluateMilestones() append-only engine with 6 milestone predicates

affects:
  - 03-02 (onboarding UI gate — consumes OnboardingPhase enum and setOnboardingPhase)
  - 03-03 (taper plan card — consumes computeTaperPlan and weeklyReductionTargetGrams)
  - 03-04 (goals and milestones UI — consumes evaluateMilestones and db.milestones)

# Tech tracking
tech-stack:
  added: []
  patterns:
    - Dexie version bump pattern (keep v1 unchanged, add v2 with all stores repeated)
    - Zustand persist migrate function for enum-replacing-boolean field migration
    - Pure function taper calculation (no side effects, testable independently)
    - Append-only milestone engine using db.milestones.put() for idempotency
    - evaluateMilestones reads Zustand state via usePreferences.getState() (not a hook)

key-files:
  created:
    - src/lib/taperCalc.ts
    - src/lib/taperCalc.test.ts
    - src/lib/milestoneEngine.ts
    - src/lib/milestoneEngine.test.ts
  modified:
    - src/lib/db.ts
    - src/lib/db.test.ts
    - src/lib/store.ts
    - src/lib/store.test.ts
    - src/components/DoseModal.test.tsx

key-decisions:
  - "Dexie v2 repeats all v1 store definitions (doses, cravings, settings) — required by Dexie versioning API"
  - "evaluateMilestones uses db.milestones.put() not add() — put is idempotent when id is the primary key"
  - "first_day_under_baseline skips when weeklyReductionTargetGrams is null (taper plan not accepted)"
  - "first_dose_after_noon uses UTC hours from ISO timestamps — consistent with existing timestamp storage convention"

patterns-established:
  - "Append-only milestone pattern: db.milestones.put() writes once, never deletes — guarantees permanence invariant"
  - "Zustand persist migration: version field + migrate callback transforms old state shape to new shape"
  - "Pure computation functions in lib/: no DB imports, no Zustand imports, testable with plain function calls"

requirements-completed: [ONBD-01, ONBD-04, PLAN-01, PLAN-02, PLAN-03, MILE-01, MILE-02, MILE-03]

# Metrics
duration: 8min
completed: 2026-03-10
---

# Phase 3 Plan 01: Data Layer Summary

**Dexie v2 milestones table, OnboardingPhase enum in Zustand with v1 migration, computeTaperPlan() pure function, and append-only evaluateMilestones() engine with 6 predicates**

## Performance

- **Duration:** 8 min
- **Started:** 2026-03-10T14:57:41Z
- **Completed:** 2026-03-10T15:02:00Z
- **Tasks:** 2
- **Files modified:** 9

## Accomplishments
- Dexie v2 schema adds milestones table with string primary key; all v1 stores (doses, cravings, settings) unchanged
- Zustand store replaces `onboardingComplete: boolean` with `OnboardingPhase` enum; adds 4 nullable goal fields and 5 new setters; persist version 2 with migrate function handles existing users
- `computeTaperPlan()` pure function: 10% reduction by default, 1 decimal rounding, custom rate supported — 6 test cases green
- `evaluateMilestones()` evaluates 6 predicates, uses `db.milestones.put()` for idempotent writes, never deletes — 17 test cases green including idempotency and milestone-permanence-after-dose-delete

## Task Commits

Each task was committed atomically:

1. **Task 1: Dexie v2 schema and Zustand store migration** - `e5206c0` (feat)
2. **Task 2: Taper calculation utility and milestone engine** - `2b24b5e` (feat)

_Note: TDD tasks committed as single feat commit (tests + implementation together per task)_

## Files Created/Modified
- `src/lib/db.ts` - Added Milestone interface and milestones table in db.version(2)
- `src/lib/db.test.ts` - Added 4 milestones table tests (put, idempotent, toArray, v1 stores intact)
- `src/lib/store.ts` - Replaced onboardingComplete with OnboardingPhase enum; added goal fields, setters, persist migration
- `src/lib/store.test.ts` - Replaced onboardingComplete tests with onboardingPhase and goal setter tests (15 tests)
- `src/lib/taperCalc.ts` - Pure computeTaperPlan() function with TaperPlan interface
- `src/lib/taperCalc.test.ts` - 6 test cases covering 10g, 7.3g, 0g, custom rate, rounding
- `src/lib/milestoneEngine.ts` - evaluateMilestones() with 6 milestone predicates, MILESTONE_DEFINITIONS, MilestoneId type
- `src/lib/milestoneEngine.test.ts` - 17 test cases covering all predicates, idempotency, milestone permanence
- `src/components/DoseModal.test.tsx` - Fixed: replaced onboardingComplete with onboardingPhase (auto-fix)

## Decisions Made
- Dexie v2 repeats all v1 store definitions — required by Dexie versioning API (not optional)
- `evaluateMilestones` reads Zustand state via `usePreferences.getState()` (synchronous, no hook) — correct for a non-component function
- `first_day_under_baseline` skips when `weeklyReductionTargetGrams` is null (user hasn't accepted taper plan)
- `first_dose_after_noon` uses UTC hours from ISO timestamps — consistent with existing codebase timestamp convention

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed DoseModal.test.tsx using removed onboardingComplete field**
- **Found during:** Task 1 (Zustand store migration)
- **Issue:** DoseModal.test.tsx reset store with `onboardingComplete: false` which no longer exists after migration
- **Fix:** Replaced with `onboardingPhase: 'unit_setup'` in the beforeEach reset
- **Files modified:** src/components/DoseModal.test.tsx
- **Verification:** Full test suite passes (100 tests green)
- **Committed in:** e5206c0 (Task 1 commit)

---

**Total deviations:** 1 auto-fixed (Rule 1 - Bug)
**Impact on plan:** Necessary correctness fix. No scope creep.

## Issues Encountered
None — plan executed cleanly. All patterns well-established from prior phases.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- All data layer contracts are live and tested
- Plan 02 (OnboardingGate component) can consume `onboardingPhase` and `setOnboardingPhase` from `usePreferences`
- Plan 03 (TaperPlanCard) can call `computeTaperPlan()` and write `weeklyReductionTargetGrams`
- Plan 04 (Goals + Milestones UI) can call `evaluateMilestones()` after dose writes and query `db.milestones`
- No blockers

---
*Phase: 03-onboarding-taper-plan-and-goals*
*Completed: 2026-03-10*
