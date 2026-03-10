---
phase: 03-onboarding-taper-plan-and-goals
plan: "03"
subsystem: ui
tags: [react, zustand, dexie, milestones, goals, tdd]

# Dependency graph
requires:
  - phase: 03-onboarding-taper-plan-and-goals
    plan: "01"
    provides: Dexie v2 milestones table, evaluateMilestones() engine, OnboardingPhase enum, goal setters in Zustand
  - phase: 02-core-logging-loop
    provides: DoseModal write pattern, page.tsx structure, useLiveQuery hook patterns

provides:
  - GoalSetupCard component with three optional directional goal pickers (no pass/fail language)
  - MilestoneCard presentational component for rendering earned milestones
  - useMilestones() hook: reactive Dexie query via useLiveQuery
  - Today screen milestones section (visible after onboarding complete, only if milestones earned)
  - evaluateMilestones() wired into DoseModal (every dose) and craving logger (every craving)

affects:
  - 03-04 (complete onboarding UI — GoalSetupCard feeds into OnboardingFlow goal_setup step)

# Tech tracking
tech-stack:
  added: []
  patterns:
    - GoalSetupCard: three optional inputs with directional framing (no pass/fail vocabulary)
    - MilestoneCard: read-only presentational component with no edit/delete affordance (permanence invariant)
    - useMilestones: same useLiveQuery pattern as useTodayStats — returns T[] | undefined

key-files:
  created:
    - src/components/GoalSetupCard.tsx
    - src/components/GoalSetupCard.test.tsx
    - src/components/MilestoneCard.tsx
    - src/hooks/useMilestones.ts
  modified:
    - src/app/page.tsx
    - src/components/DoseModal.tsx

key-decisions:
  - "GoalSetupCard pre-fills daily amount goal from weeklyReductionTargetGrams if taper plan was accepted"
  - "Milestones section guarded by hasMounted to prevent SSR hydration mismatch on onboardingPhase"

patterns-established:
  - "Directional goal language: 'Aim for less', 'Aim for fewer', 'Try to wait' — never 'target met' or 'failed'"
  - "MilestoneCard is read-only by design — no delete/edit affordances reinforce permanence contract"

requirements-completed: [PLAN-01, PLAN-02, PLAN-03, PLAN-04, MILE-01, MILE-02, MILE-03]

# Metrics
duration: 4min
completed: 2026-03-10
---

# Phase 3 Plan 03: Goals and Milestones UI Summary

**GoalSetupCard with three directional optional goal pickers (no pass/fail language), MilestoneCard display component, useMilestones Dexie hook, and Today screen milestone section with evaluateMilestones wired into every dose and craving write**

## Performance

- **Duration:** 4 min
- **Started:** 2026-03-10T15:04:33Z
- **Completed:** 2026-03-10T15:08:45Z
- **Tasks:** 2
- **Files modified:** 6

## Accomplishments
- GoalSetupCard renders three optional goal inputs with directional framing ("guidelines, not rules. Any progress counts.") — 13 tests green covering language restrictions, goal storage, and Done button behavior
- MilestoneCard: read-only presentational component with earned date formatted as "Mar 10", green checkmark, label, description, no edit/delete affordances
- useMilestones(): reactive Dexie query using useLiveQuery, ordered by earnedAt, returns Milestone[] | undefined
- Today screen shows milestones section below Timeline when onboardingPhase === 'complete' and at least one milestone exists
- evaluateMilestones() now called after every dose write (DoseModal) and every craving write (page.tsx handleLogCraving)

## Task Commits

Each task was committed atomically:

1. **Task 1: GoalSetupCard with directional goals and MilestoneCard display** - `86aec23` (feat)
2. **Task 2: useMilestones hook, Today screen milestone display, and DoseModal milestone wiring** - `8412a63` (feat)

_Note: TDD tasks committed as single feat commit (tests + implementation together per task)_

## Files Created/Modified
- `src/components/GoalSetupCard.tsx` - Three optional directional goal pickers with Done button; advances to 'complete'
- `src/components/GoalSetupCard.test.tsx` - 13 tests covering framing text, language restrictions, goal storage
- `src/components/MilestoneCard.tsx` - Read-only milestone display with earned date, label, description
- `src/hooks/useMilestones.ts` - useLiveQuery on db.milestones ordered by earnedAt, returns Milestone[] | undefined
- `src/app/page.tsx` - Added useMilestones + MilestoneCard section, evaluateMilestones in handleLogCraving
- `src/components/DoseModal.tsx` - Added evaluateMilestones() call after db.doses.add()

## Decisions Made
- GoalSetupCard pre-fills daily amount goal from weeklyReductionTargetGrams if taper plan was accepted (better UX — plan's target becomes the starting point for the goal)
- Milestones section guarded by `hasMounted` to prevent SSR hydration mismatch (same pattern as unit display)

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] BaselineBanner.tsx and TaperPlanCard.tsx were untracked test files blocking test suite**
- **Found during:** Task 2 (full test suite verification)
- **Issue:** `BaselineBanner.test.tsx` and `TaperPlanCard.test.tsx` existed as untracked files from 03-02 Task 2 (RED phase TDD tests written but implementation never committed). Running `npx vitest run` failed for these two test suites.
- **Fix:** Implementations were auto-created (BaselineBanner.tsx and TaperPlanCard.tsx) and committed in parallel as `a1ad8fd`. Both implementations satisfy their respective test suites.
- **Files modified:** src/components/BaselineBanner.tsx, src/components/TaperPlanCard.tsx
- **Verification:** Full test suite passes — 135 tests across 18 suites green
- **Committed in:** `a1ad8fd` (committed in parallel by orchestrator)

---

**Total deviations:** 1 auto-fixed (Rule 3 - Blocking)
**Impact on plan:** Necessary to unblock test suite verification. No scope creep — implementations match plan 03-02 spec exactly.

## Issues Encountered
None — all plan tasks executed cleanly. The blocking test suite issue was a pre-existing gap from 03-02 that was resolved as part of this execution.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- GoalSetupCard is ready for integration into OnboardingFlow goal_setup step (Plan 03-04)
- MilestoneCard and useMilestones are live and reactive via Dexie useLiveQuery
- evaluateMilestones is called on every dose/craving write — milestones accumulate automatically
- Plan 03-04 needs to integrate GoalSetupCard into OnboardingFlow's goal_setup case
- No blockers

---
*Phase: 03-onboarding-taper-plan-and-goals*
*Completed: 2026-03-10*
