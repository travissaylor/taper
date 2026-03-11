# Project Retrospective

*A living document updated after each milestone. Lessons feed forward into future planning.*

## Milestone: v1.1 — Refactor & Simplify

**Shipped:** 2026-03-11
**Phases:** 6 | **Plans:** 18

### What Was Built
- Stripped dead features (milestones, numpad, baseline gate) with 4 Dexie/Zustand migrations
- Bottom drawer dose/craving logging with device keyboard, mood/intensity gradient sliders
- Unified EntryCard component shared between Today and History pages
- Taper plan as first-class data model with setup screen, daily targets, and days remaining
- Progress page taper chart showing actual vs plan with future projections
- Capsule weight configuration in taper setup flow
- Icons-only nav, teal-only palette, flattened card styling
- PWA icons for iOS/Android home screens and expanded service worker for full offline

### What Worked
- Phased migration strategy (Dexie v1→v4, Zustand v1→v4) kept each migration small and testable
- vaul drawers solved iOS keyboard avoidance cleanly — no custom viewport hacks needed
- Shared EntryCard pattern eliminated duplication between Today and History
- Step-down taper model was much simpler than percentage-based — fewer edge cases

### What Was Inefficient
- 4 separate Dexie version bumps across phases (v1→v2→v3→v4) — could have been consolidated if phases were planned together
- PWA icon generation was trial-and-error with iOS requirements
- Some SUMMARY.md files lacked one_liner fields, making automated extraction impossible

### Patterns Established
- type="text" inputMode="decimal" for all numeric inputs (no type="number" anywhere)
- vaul Drawer pattern with GradientSlider for optional metadata
- EntryCard accordion with parent-controlled expand state
- str.replace(/-/g, '/') for local timezone date parsing
- SW unit testing via new Function() with mocked self/caches/fetch

### Key Lessons
1. Consolidate data migrations when possible — 4 Dexie versions in one milestone is excessive
2. Fixed-gram step-down is dramatically simpler than percentage-based taper — always prefer deterministic math
3. Device keyboard + bottom drawer is better UX than custom numpad for numeric input

---

## Cross-Milestone Trends

### Process Evolution

| Milestone | Phases | Plans | Key Change |
|-----------|--------|-------|------------|
| v1.0 | 4 | 13 | Initial build with GSD framework |
| v1.1 | 6 | 18 | Refactor-heavy; more migrations than new features |

### Top Lessons (Verified Across Milestones)

1. Local-only architecture keeps scope small and UX fast — no auth/sync complexity
2. Non-judgmental framing matters at every level (no red, no failures, no streaks)
