---
phase: quick
plan: 1
subsystem: dev-tools
tags: [seed, developer-tools, settings, testing]
dependency_graph:
  requires: [db, store, milestoneEngine]
  provides: [seed-data-function, dev-tools-ui]
  affects: [settings-page]
tech_stack:
  added: []
  patterns: [deterministic-seed, zustand-getstate-setState]
key_files:
  created:
    - src/lib/seed.ts
  modified:
    - src/app/settings/page.tsx
    - src/lib/store.ts
decisions:
  - Deterministic seed (no Math.random) for predictable, testable results
  - UTC-anchored timestamps ensure correct day boundaries regardless of local timezone
  - Preferences set before evaluateMilestones() so milestone checks see correct state
  - Pre-existing TypeScript cast error in store.ts fixed inline (Rule 1)
metrics:
  duration: 2min
  completed: 2026-03-10
  tasks: 2
  files: 3
---

# Quick Task 1: Seed Sample Data — Summary

**One-liner:** Deterministic 46-dose seed across 14 days with cravings, milestone evaluation, and Developer Tools UI in settings.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Create seed data module | 5ac26e1 | src/lib/seed.ts |
| 2 | Add seed button to settings page | 2b5fcfa | src/app/settings/page.tsx, src/lib/store.ts |

## What Was Built

**`src/lib/seed.ts`** — exports `seedSampleData()`:
- Clears doses, cravings, milestones tables before seeding (idempotent)
- Generates 46 deterministic dose entries across 14 calendar days
  - Days 13-7 ago: baseline period (~10g/day, 3-5 doses, starting 7-8am UTC)
  - Days 6-0 ago: tapering period (~6g/day, 2-4 doses, first dose pushed to 10am+ UTC)
  - Day 4 ago: first dose at UTC hour 12 to trigger `first_dose_after_noon` milestone
  - Day 2 ago: only 4g total to trigger `first_day_under_baseline` milestone
- Generates 10 cravings (intensities 1-5, more dense in tapering week)
- Sets all Zustand preferences to post-onboarding state (grams, 0.5g capsule, 2g/week reduction target, 8g daily goal, 4 doses/day goal, 10am first-dose goal)
- Calls `evaluateMilestones()` to naturally earn all applicable milestones

**`src/app/settings/page.tsx`** — Developer Tools section:
- "Seed Sample Data" button (indigo): calls seedSampleData(), shows "Seeding...", then "Done! Reload to see data.", reloads after 1s
- "Clear All Data" button (red): clears all DB tables, resets preferences to unit_setup state, reloads after 1s
- Both buttons disable during loading/done states

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed pre-existing TypeScript error in store.ts**
- **Found during:** Task 2 (pnpm build)
- **Issue:** `return s as PreferencesState` — TS error "Conversion of type 'Record<string, unknown>' may be a mistake"
- **Fix:** Changed to `return s as unknown as PreferencesState` (standard double-cast pattern)
- **Files modified:** src/lib/store.ts
- **Commit:** 2b5fcfa

## Verification

- `pnpm build` completes without errors
- 129 tests pass (6 pre-existing DoseModal failures unrelated to this work)
- Settings page renders "Developer Tools" section with Seed and Clear buttons
- Seed function populates 14 days of doses, 10 cravings, sets all preferences, earns milestones

## Self-Check: PASSED

- FOUND: src/lib/seed.ts
- FOUND: src/app/settings/page.tsx
- FOUND: commit 5ac26e1 (Task 1)
- FOUND: commit 2b5fcfa (Task 2)
