---
phase: 09-capsule-gram-weight-configuration-in-taper-setup
plan: 01
subsystem: ui
tags: [react, zustand, vitest, testing-library, inputs]

# Dependency graph
requires:
  - phase: 08-taper-plan-and-visualization
    provides: TaperSetupScreen and Settings page with capsule weight support
provides:
  - Conditional grams-per-capsule input in TaperSetupScreen when unit is capsules
  - Settings capsule weight input fixed to type=text inputMode=decimal convention
  - Test coverage for TaperSetupScreen capsule weight behaviors
affects: [future-ui-phases]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "capsuleWeightText local string state with sanitizeDecimalInput mirrors doseText/reductionText pattern"
    - "Conditional section between unit toggle and dose input for capsule-specific config"

key-files:
  created:
    - src/components/TaperSetupScreen.test.tsx
  modified:
    - src/components/TaperSetupScreen.tsx
    - src/app/settings/page.tsx

key-decisions:
  - "capsuleWeightText local state initialized from store value, not reset when toggling to grams"
  - "handleCapsuleWeightChange calls setCapsuleWeight immediately on valid input (no save button)"
  - "Settings capsule weight: removed min/max/step attributes (HTML number-input attrs, not applicable to text)"

patterns-established:
  - "Local text state for decimal inputs: useState(String(storeValue)) + sanitizeDecimalInput on change"

requirements-completed: [CAPS-01, CAPS-02]

# Metrics
duration: 5min
completed: 2026-03-11
---

# Phase 9 Plan 1: Capsule Gram Weight Configuration Summary

**Conditional grams-per-capsule input in TaperSetupScreen with immediate Zustand persistence, and type=text inputMode=decimal fix in Settings replacing the type=number violation**

## Performance

- **Duration:** ~5 min
- **Started:** 2026-03-11T21:00:00Z
- **Completed:** 2026-03-11T21:05:00Z
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments
- TaperSetupScreen now shows a "Grams per capsule" input when unit is capsules, hidden for grams
- Capsule weight changes persist to Zustand store immediately on valid input
- Start My Plan uses the user-configured capsule weight (not hardcoded default) for gram conversion
- Settings capsule weight input fixed from type="number" to type="text" inputMode="decimal" with local text state and sanitizeDecimalInput
- 7 new tests covering all capsule weight behaviors in TaperSetupScreen
- Full test suite: 144 tests all passing, no regressions

## Task Commits

Each task was committed atomically:

1. **Task 1: Add capsule weight input to TaperSetupScreen** - `e077e34` (feat + test, TDD)
2. **Task 2: Fix Settings capsule weight input to use text+decimal convention** - `c901643` (fix)

## Files Created/Modified
- `src/components/TaperSetupScreen.tsx` - Added setCapsuleWeight selector, capsuleWeightText local state, handleCapsuleWeightChange handler, conditional capsule weight section JSX
- `src/components/TaperSetupScreen.test.tsx` - 7 tests: visibility by unit, store interaction, form submission with custom weight
- `src/app/settings/page.tsx` - Added capsuleWeightText state, replaced type="number" input with type="text" inputMode="decimal" using sanitizeDecimalInput

## Decisions Made
- `capsuleWeightText` initialized from `String(capsuleWeight)` at component mount; not reset on unit toggle (user's configured weight persists)
- Settings fix removed `min`, `max`, `step` HTML attributes since they apply only to `type="number"` inputs
- `setCapsuleWeight` called immediately on valid input change (no Save button for this field) — consistent with how the original Settings input worked

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- Capsule weight configuration is now available during initial setup, resolving incorrect gram conversions from day one
- No type="number" inputs remain in the codebase (verified with grep)
- Phase 9 plan 1 complete; phase 9 is now done

---
*Phase: 09-capsule-gram-weight-configuration-in-taper-setup*
*Completed: 2026-03-11*
