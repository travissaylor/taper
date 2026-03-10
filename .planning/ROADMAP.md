# Roadmap: Taper

## Overview

Four phases that build from the data foundation outward: storage layer first, then the daily logging loop that earns trust through speed and non-judgment, then onboarding that gates goal-setting behind real baseline data, then the progress layer that makes invisible reduction visible. Each phase delivers one coherent capability that the next phase depends on.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Foundation** - Local-first data layer, storage persistence, and PWA manifest (completed 2026-03-10)
- [x] **Phase 2: Core Logging Loop** - Dose entry, craving entry, Today screen, and history (completed 2026-03-10)
- [x] **Phase 3: Onboarding, Taper Plan, and Goals** - Baseline gate, plan generation, soft goals, and milestones (completed 2026-03-10)
- [x] **Phase 4: Progress and Insights** - Charts, trends, craving resistance, and gentle insight cards (completed 2026-03-10)

## Phase Details

### Phase 1: Foundation
**Goal**: The app can safely store and retrieve user data on-device with no risk of silent eviction
**Depends on**: Nothing (first phase)
**Requirements**: DATA-01, DATA-02, DATA-03, DATA-04
**Success Criteria** (what must be TRUE):
  1. App stores all data in IndexedDB with no server requests — verified by inspecting DevTools Network tab (empty)
  2. User can configure preferred unit (grams or capsules) and capsule weight, and the setting persists across app restarts
  3. App requests persistent storage on init — `navigator.storage.persist()` returns true and is confirmed in DevTools Storage
  4. App installs as a PWA (has manifest, service worker) and launches offline after first visit
**Plans:** 2/2 plans complete

Plans:
- [x] 01-01-PLAN.md — Data layer: Dexie DB, Zustand store, useHasMounted hook, tests
- [x] 01-02-PLAN.md — PWA infrastructure, AppInit, settings page, layout updates

### Phase 2: Core Logging Loop
**Goal**: Users can log a dose or craving in under 10 seconds and see their day at a glance
**Depends on**: Phase 1
**Requirements**: DOSE-01, DOSE-02, DOSE-03, DOSE-04, DOSE-05, DOSE-06, DOSE-07, CRAV-01, CRAV-02, CRAV-03, TDAY-01, TDAY-02, TDAY-03, TDAY-04, HIST-01, HIST-02
**Success Criteria** (what must be TRUE):
  1. User can tap the dose logger, enter an amount via numpad, and confirm — entire flow completes in under 10 seconds
  2. User sees visual confirmation immediately after logging, with unit remembered from last entry
  3. User can log a craving with one tap (optional intensity rating) and it appears separately from doses
  4. Today screen shows doses taken today vs target, running total, and time since last dose — all on one screen
  5. User can view full chronological history and edit or delete any entry
**Plans:** 4/4 plans complete

Plans:
- [ ] 02-01-PLAN.md — Utility functions (numpad, date) and navigation infrastructure (TabBar)
- [ ] 02-02-PLAN.md — Full-screen dose entry modal with custom numpad
- [ ] 02-03-PLAN.md — History calendar view, day detail, and entry editing
- [ ] 02-04-PLAN.md — Today screen with craving logging, summary stats, and timeline

### Phase 3: Onboarding, Taper Plan, and Goals
**Goal**: New users are gently guided through baseline logging, receive a data-driven taper suggestion, and can set soft directional goals — with milestones that can never be lost
**Depends on**: Phase 2
**Requirements**: ONBD-01, ONBD-02, ONBD-03, ONBD-04, ONBD-05, PLAN-01, PLAN-02, PLAN-03, PLAN-04, MILE-01, MILE-02, MILE-03
**Success Criteria** (what must be TRUE):
  1. A new user is taken through unit config → baseline week → taper plan → goal selection before any targets are shown
  2. During baseline week, no goals or targets are visible — the screen communicates "learning your pattern" clearly
  3. After 5-7 days of logging, the app auto-suggests a ~10% weekly reduction plan calculated from actual average — user can accept, adjust, or skip
  4. User can set directional goals (reduce amount, reduce frequency, push first dose later) framed as progress, not pass/fail
  5. User earns permanent milestones based on cumulative facts — a bad day does not erase any earned milestone
**Plans:** 4/4 plans complete

Plans:
- [ ] 03-01-PLAN.md — Data layer: Dexie v2 milestones table, Zustand onboarding phase + goals, taper calc, milestone engine
- [ ] 03-02-PLAN.md — Onboarding flow: OnboardingGate, OnboardingFlow, BaselineBanner, TaperPlanCard, baseline stats
- [ ] 03-03-PLAN.md — Goal setup card with directional framing, MilestoneCard, Today screen milestone display
- [ ] 03-04-PLAN.md — Wire GoalSetupCard into flow, goals summary on Today screen, human verification

### Phase 4: Progress and Insights
**Goal**: Users can see their reduction trend over time and receive gentle, data-backed encouragement
**Depends on**: Phase 3
**Requirements**: PROG-01, PROG-02, PROG-03, PROG-04, INSI-01, INSI-02, INSI-03
**Success Criteria** (what must be TRUE):
  1. User sees a weekly bar chart of total daily consumption with a visible downward trend and target line — no red colors or failure language anywhere
  2. User sees a dose delay chart showing average first-dose time trending later each week
  3. User sees craving resistance rate (logged cravings vs doses taken) expressed as positive framing
  4. User sees gentle insight cards based on their data (time patterns, weekly comparisons, milestones) — empty state shown gracefully before 7 days of data
**Plans:** 3/3 plans complete

Plans:
- [ ] 04-01-PLAN.md — Data layer: aggregation hooks (daily grams, first-dose delay), insight engine, resistance stats, tests
- [ ] 04-02-PLAN.md — Chart components (ConsumptionChart, DoseDelayChart), ResistanceCard, InsightCard, Progress page, TabBar update
- [ ] 04-03-PLAN.md — Visual verification via agent-browser and human checkpoint

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation | 2/2 | Complete    | 2026-03-10 |
| 2. Core Logging Loop | 4/4 | Complete    | 2026-03-10 |
| 3. Onboarding, Taper Plan, and Goals | 4/4 | Complete    | 2026-03-10 |
| 4. Progress and Insights | 3/3 | Complete   | 2026-03-10 |
