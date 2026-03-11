# Roadmap: Taper

## Milestones

- ✅ **v1.0 Core Taper Tracker** - Phases 1-4 (shipped 2026-03-10)
- 🚧 **v1.1 Refactor & Simplify** - Phases 5-10 (in progress)

## Phases

<details>
<summary>✅ v1.0 Core Taper Tracker (Phases 1-4) - SHIPPED 2026-03-10</summary>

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
- [x] 02-01-PLAN.md — Utility functions (numpad, date) and navigation infrastructure (TabBar)
- [x] 02-02-PLAN.md — Full-screen dose entry modal with custom numpad
- [x] 02-03-PLAN.md — History calendar view, day detail, and entry editing
- [x] 02-04-PLAN.md — Today screen with craving logging, summary stats, and timeline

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
- [x] 03-01-PLAN.md — Data layer: Dexie v2 milestones table, Zustand onboarding phase + goals, taper calc, milestone engine
- [x] 03-02-PLAN.md — Onboarding flow: OnboardingGate, OnboardingFlow, BaselineBanner, TaperPlanCard, baseline stats
- [x] 03-03-PLAN.md — Goal setup card with directional framing, MilestoneCard, Today screen milestone display
- [x] 03-04-PLAN.md — Wire GoalSetupCard into flow, goals summary on Today screen, human verification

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
- [x] 04-01-PLAN.md — Data layer: aggregation hooks (daily grams, first-dose delay), insight engine, resistance stats, tests
- [x] 04-02-PLAN.md — Chart components (ConsumptionChart, DoseDelayChart), ResistanceCard, InsightCard, Progress page, TabBar update
- [x] 04-03-PLAN.md — Visual verification via agent-browser and human checkpoint

</details>

### v1.1 Refactor & Simplify (In Progress)

**Milestone Goal:** Strip the app down to a cleaner, more minimal experience — taper plan as first-class citizen, device keyboard instead of custom numpad, redesigned logging drawers, and visual cleanup.

- [x] **Phase 5: Cleanup and Primitives** - Remove dead features (milestones, numpad, baseline gate), run data migrations, build GradientSlider and icons-only nav (completed 2026-03-11)
- [x] **Phase 6: Logging Drawers** - Dose and craving entry via bottom drawer with device keyboard, mood/intensity gradient sliders (completed 2026-03-11)
- [x] **Phase 7: Today, History, and Entry List** - Shared entry component, Today page rework, History inline entries below calendar (completed 2026-03-11)
- [x] **Phase 8: Taper Plan and Visualization** - Taper plan as first-class data model, simplified onboarding, Progress page actual-vs-plan chart (completed 2026-03-11)
- [x] **Phase 9: Capsule Gram Weight Configuration** - Capsule weight input in taper setup flow, Settings input convention fix (completed 2026-03-11)
- [x] **Phase 10: PWA Icons & Offline** - Proper app icons for iOS/Android home screens, service worker caching for true offline support (completed 2026-03-11)

## Phase Details

### Phase 5: Cleanup and Primitives
**Goal**: Dead features are removed, data migrations are in place, and the primitive UI components that all later phases depend on are built
**Depends on**: Phase 4 (v1.0 complete)
**Requirements**: CLNP-01, CLNP-02, CLNP-03, CLNP-04, CLNP-05, NAV-01, NAV-02
**Success Criteria** (what must be TRUE):
  1. Bottom nav shows icons only with no text labels, and each icon has an aria-label readable by a screen reader
  2. All yellow and amber colors are gone from the UI — only teal, stone grays, and white remain
  3. The milestones feature is completely absent: no milestone cards in the UI, no milestones table in the database (Dexie v3)
  4. Custom numpad component does not appear anywhere in the app — all existing entry points use native input before drawers are built
  5. Existing users' data is intact and the app loads without runtime errors after migrations run
**Plans:** 3/3 plans complete

Plans:
- [ ] 05-01-PLAN.md — Data migrations (Dexie v3, Zustand v3) and dead code deletion (milestones, numpad, baseline gate)
- [ ] 05-02-PLAN.md — Visual cleanup (remove amber, flatten cards) and icons-only TabBar with lucide-react
- [ ] 05-03-PLAN.md — GradientSlider primitive component with tests and cross-browser CSS

### Phase 6: Logging Drawers
**Goal**: Users can log a dose or craving via a bottom drawer that uses the device keyboard and never buries the confirm button on iOS
**Depends on**: Phase 5
**Requirements**: DLOG-01, DLOG-02, DLOG-03, DLOG-04, CRAV-04, CRAV-05
**Success Criteria** (what must be TRUE):
  1. User taps Log Dose, a bottom drawer slides up, the device numeric keyboard appears, and the confirm button is visible above the keyboard on iPhone
  2. User can toggle between grams and capsules inside the dose drawer — the amount converts correctly via capsule weight setting
  3. Dose drawer includes a mood gradient slider (red to green) that is optional and does not block logging
  4. Dose drawer has an Advanced section that expands to reveal custom date/time fields for backfilling entries
  5. User logs a craving via a bottom drawer with the same visual pattern as the dose drawer, including an intensity gradient slider
**Plans:** 3/3 plans complete

Plans:
- [ ] 06-01-PLAN.md — Install vaul, Dexie v4 migration (float mood/intensity), extract shared input utilities
- [ ] 06-02-PLAN.md — DoseDrawer component with unit toggle, mood slider, advanced backfill section
- [ ] 06-03-PLAN.md — CravingDrawer, wire both drawers into Today page, delete old DoseModal/CravingToast

### Phase 7: Today, History, and Entry List
**Goal**: Today entries and History entries share one component, Today shows an editable live list, and History displays entries inline below the calendar
**Depends on**: Phase 6
**Requirements**: TDAY-05, TDAY-06, TDAY-07, TDAY-08, HIST-03, HIST-04
**Success Criteria** (what must be TRUE):
  1. Today page shows today's total and user can tap it to toggle between grams and capsules display
  2. Today page shows time since last dose in human-readable form (minutes, hours, or days as appropriate)
  3. Today page shows a list of today's dose and craving entries — user can tap any entry to edit or delete it
  4. History page shows entries for the selected calendar day directly below the calendar — no page navigation required
  5. Editing an entry in History uses the same component as editing an entry on Today
**Plans:** 2/2 plans complete

Plans:
- [ ] 07-01-PLAN.md — Shared foundation: entryUtils, useDayEntries hook, EntryCard component, EntryEditForm updates
- [ ] 07-02-PLAN.md — SummaryCard tap-to-toggle, Today page EntryCard list, History inline entries, cleanup

### Phase 8: Taper Plan and Visualization
**Goal**: Users set their taper goal upfront, the app tracks it as structured data, and the Progress page shows actual consumption against the plan with a future projection
**Depends on**: Phase 7
**Requirements**: TPLN-01, TPLN-02, TPLN-03, TPLN-04, TPLN-05, TPLN-06
**Success Criteria** (what must be TRUE):
  1. A new user sets their current daily dose and weekly reduction amount before reaching the main app — no baseline wait required
  2. Today page shows how many days remain until the taper plan reaches its floor dose
  3. Today page shows the daily target dose derived from the taper plan
  4. User can navigate to Settings and edit their taper plan (current dose, weekly reduction) at any time
  5. Progress page shows a line chart with actual daily consumption and the taper plan target line, including future projected days in a distinct color
**Plans:** 3/3 plans complete

Plans:
- [ ] 08-01-PLAN.md — Zustand v4 migration + taperCalc.ts rewrite (step-down model with tests)
- [ ] 08-02-PLAN.md — TaperSetupScreen component + Today page setup gate and taper info display
- [ ] 08-03-PLAN.md — TaperChart on Progress page + Settings taper plan editing section

### Phase 9: Capsule Gram Weight Configuration
**Goal**: New capsule users can configure their capsule gram weight during initial taper setup so their plan stores correct gram values from day one, and all numeric inputs follow the project type="text" inputMode="decimal" convention
**Depends on**: Phase 8
**Requirements**: CAPS-01, CAPS-02
**Success Criteria** (what must be TRUE):
  1. When a user selects Capsules in TaperSetupScreen, a "Grams per capsule" input appears between the unit toggle and the dose field
  2. The capsule weight value persists to the store immediately, so even if the user skips setup, their configured weight is saved
  3. Start My Plan uses the user-configured capsule weight for gram conversion (not the default 0.5)
  4. Settings capsule weight input uses type="text" inputMode="decimal" (no type="number" inputs remain in the codebase)
**Plans:** 1/1 plans complete

Plans:
- [ ] 09-01-PLAN.md — Add capsule weight input to TaperSetupScreen + fix Settings input convention

### Phase 10: PWA Icons, Favicon, and Offline Support with iPhone Focus
**Goal**: App has properly designed icons for iOS and Android home screens, and works fully offline after first visit
**Depends on**: Phase 9
**Requirements**: PWA-01, PWA-02, PWA-03, PWA-04
**Success Criteria** (what must be TRUE):
  1. iPhone home screen shows a teal icon with white "T" — not a page screenshot
  2. Android manifest has separate any and maskable icon entries with correct safe-zone padding
  3. App loads and functions fully offline (JS/CSS cached, not just HTML shell)
  4. All 4 app routes are navigable offline
**Plans:** 2/2 plans complete

Plans:
- [ ] 10-01-PLAN.md — Icon PNGs (apple-icon, 192, 512, 512-maskable), manifest purpose fix, layout theme-color cleanup
- [ ] 10-02-PLAN.md — Service worker expansion: _next/static caching, all-route shell, unit tests

## Progress

**Execution Order:**
Phases execute in numeric order: 5 → 6 → 7 → 8 → 9 → 10

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 1. Foundation | v1.0 | 2/2 | Complete | 2026-03-10 |
| 2. Core Logging Loop | v1.0 | 4/4 | Complete | 2026-03-10 |
| 3. Onboarding, Taper Plan, and Goals | v1.0 | 4/4 | Complete | 2026-03-10 |
| 4. Progress and Insights | v1.0 | 3/3 | Complete | 2026-03-10 |
| 5. Cleanup and Primitives | v1.1 | 3/3 | Complete | 2026-03-11 |
| 6. Logging Drawers | v1.1 | 3/3 | Complete | 2026-03-11 |
| 7. Today, History, and Entry List | v1.1 | 2/2 | Complete | 2026-03-11 |
| 8. Taper Plan and Visualization | v1.1 | 3/3 | Complete | 2026-03-11 |
| 9. Capsule Gram Weight Configuration | v1.1 | 1/1 | Complete | 2026-03-11 |
| 10. PWA Icons & Offline | 2/2 | Complete    | 2026-03-11 | - |
