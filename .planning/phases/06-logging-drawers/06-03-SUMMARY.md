---
phase: 06-logging-drawers
plan: 03
subsystem: components
tags: [craving-drawer, drawer-migration, mood, intensity, cleanup]
dependency_graph:
  requires: [06-02]
  provides: [CravingDrawer, drawer-migration-complete]
  affects: [page.tsx, Timeline, EntryEditForm, history-page]
tech_stack:
  added: []
  patterns: [vaul-drawer, GradientSlider, float-mood-intensity, legacy-value-compat]
key_files:
  created:
    - src/components/CravingDrawer.tsx
    - src/components/CravingDrawer.test.tsx
  modified:
    - src/app/page.tsx
    - src/components/Timeline.tsx
    - src/components/EntryEditForm.tsx
    - src/components/EntryEditForm.test.tsx
    - src/app/history/[date]/page.tsx
  deleted:
    - src/components/DoseModal.tsx
    - src/components/DoseModal.test.tsx
    - src/components/CravingToast.tsx
    - src/components/CravingToast.test.tsx
decisions:
  - CravingDrawer has no advanced section — cravings are always logged now, not backfilled
  - Legacy string mood and 1-5 integer intensity values handled at read-time with typeof checks
  - EntryEditForm uses GradientSlider for both mood and intensity; legacy values converted on load
metrics:
  duration: 4
  completed_date: "2026-03-11"
  tasks_completed: 2
  files_changed: 11
---

# Phase 6 Plan 3: CravingDrawer and Drawer Migration Complete Summary

**One-liner:** CravingDrawer with vaul bottom drawer and intensity GradientSlider; full drawer migration replacing DoseModal/CravingToast.

## What Was Built

Complete drawer migration: CravingDrawer component built with same vaul shell as DoseDrawer, wired into Today page alongside DoseDrawer, old DoseModal and CravingToast deleted, and mood/intensity display updated across Timeline, EntryEditForm, and history page to handle both legacy and new float values.

## Tasks Completed

| Task | Description | Commit |
|------|-------------|--------|
| 1 | Build CravingDrawer with TDD tests | 4133218 |
| 2 | Wire drawers, delete old components, update displays | 1d20085 |

## Key Changes

### CravingDrawer (new)
- Bottom drawer using vaul with same visual shell as DoseDrawer (handle, overlay, rounded-t-2xl, sticky footer)
- GradientSlider for intensity with green-to-red colors (`['#22c55e', '#eab308', '#ef4444']`)
- Intensity is optional — saves without intensity field if slider not interacted with
- No advanced section (cravings always logged now, no backfill)

### page.tsx (updated)
- Replaced `DoseModal` + `CravingToast` with `DoseDrawer` + `CravingDrawer`
- `showDoseModal` → `doseDrawerOpen`, new `cravingDrawerOpen` state
- `handleLogCraving` and `cravingToastState` removed — craving creation now inside CravingDrawer
- "Resisting? Log as craving instead" in DoseDrawer sets both drawers' state

### Timeline.tsx (updated)
- `renderMoodBadge()`: float mood uses range thresholds (<0.33=Rough, ≤0.66=Okay, >0.66=Good); legacy string mood uses MOOD_CONFIG
- `renderIntensityBadge()`: float 0-1 displays as percentage; legacy 1-5 displays as `/5`

### EntryEditForm.tsx (updated)
- Mood field: replaced 3 discrete buttons with GradientSlider (red-yellow-green)
- Intensity field: replaced 5 discrete buttons with GradientSlider (green-yellow-red)
- Legacy string mood converted on load: rough=0.15, okay=0.5, good=0.85
- Legacy integer intensity (1-5) converted on load: intensity/5

### history/[date]/page.tsx (updated)
- Same mood/intensity display logic as Timeline (both legacy and float values)

## Deleted Components

- `DoseModal.tsx` + `DoseModal.test.tsx` — replaced by DoseDrawer
- `CravingToast.tsx` + `CravingToast.test.tsx` — replaced by CravingDrawer

## Test Results

- 121 passing tests (new: 10 CravingDrawer tests, 9 updated EntryEditForm tests)
- 5 pre-existing failures in `useFirstDoseDelay.test.ts` and `useProgressData.test.ts` (unrelated to this plan, existed before these changes)

## Deviations from Plan

None - plan executed exactly as written.

## Self-Check

- [x] CravingDrawer.tsx exists and has 85+ lines
- [x] CravingDrawer.test.tsx exists with 10 tests
- [x] page.tsx uses DoseDrawer and CravingDrawer imports
- [x] DoseModal.tsx deleted
- [x] CravingToast.tsx deleted
- [x] Timeline.tsx handles typeof mood === 'number'
- [x] EntryEditForm uses GradientSlider for mood and intensity
- [x] All new tests pass
