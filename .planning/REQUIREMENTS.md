# Requirements: Taper

**Defined:** 2026-03-10
**Core Value:** Every interaction makes logging a dose or craving take less than 10 seconds, so the user actually does it — because consistent tracking is what makes gradual reduction work.

## v1.1 Requirements

Requirements for v1.1 Refactor & Simplify. Each maps to roadmap phases.

### Taper Plan

- [x] **TPLN-01**: User can set their current daily dose and weekly reduction amount (default 0.5g) on first launch
- [x] **TPLN-02**: App calculates and displays daily target based on taper plan
- [x] **TPLN-03**: Today page shows days remaining until taper plan complete
- [x] **TPLN-04**: User can edit taper plan settings from the Settings page
- [x] **TPLN-05**: Progress page shows actual consumption vs taper plan line chart
- [x] **TPLN-06**: Progress page chart shows future projected days in a different color based on the plan

### Capsule Configuration

- [x] **CAPS-01**: When user selects capsules in TaperSetupScreen, a grams-per-capsule input appears inline so the taper plan stores correct gram values from day one
- [x] **CAPS-02**: Settings capsule weight input uses type="text" inputMode="decimal" per project convention (fix type="number" violation)

### Dose Logging

- [x] **DLOG-01**: User logs a dose via bottom drawer (not full-screen modal) with device keyboard
- [x] **DLOG-02**: User can toggle between grams and capsules in the dose drawer (capsules convert via settings)
- [x] **DLOG-03**: Dose drawer includes mood gradient slider (red→yellow→green, normalized 0-1)
- [x] **DLOG-04**: Dose drawer has collapsible Advanced section for setting custom date/time (backfilling)

### Craving Logging

- [x] **CRAV-04**: User logs a craving via bottom drawer with intensity gradient slider
- [x] **CRAV-05**: Craving drawer uses same visual pattern as dose drawer

### Today Page

- [x] **TDAY-05**: User sees daily consumption total that toggles between grams and capsules on tap
- [x] **TDAY-06**: User sees time since last dose (minutes, hours, or days as appropriate)
- [x] **TDAY-07**: Today page shows editable list of today's entries (doses + cravings)
- [x] **TDAY-08**: User can tap an entry to edit or delete it (inline or via detail screen)

### History

- [x] **HIST-03**: Calendar view shows entries for selected day below the calendar (no separate route)
- [x] **HIST-04**: History entries use the same shared component as Today entries

### Navigation

- [x] **NAV-01**: Bottom nav uses descriptive icons only (no text labels)
- [x] **NAV-02**: Bottom nav icons have aria-labels for accessibility

### Visual & Cleanup

- [x] **CLNP-01**: Remove all yellow/amber colors from the UI; keep teal as primary accent
- [x] **CLNP-02**: Remove milestones feature (DB migration, components, engine)
- [x] **CLNP-03**: Remove baseline gate (Zustand migration, users go straight to goal setting)
- [x] **CLNP-04**: Remove custom numpad component and utilities
- [x] **CLNP-05**: Overall minimal, clean aesthetic refresh

### PWA & Offline

- [x] **PWA-01**: iOS home screen shows a designed teal icon with white "T" (apple-touch-icon via Next.js file convention)
- [x] **PWA-02**: Manifest icons have correct purpose entries (separate any and maskable with safe-zone padding)
- [x] **PWA-03**: theme-color uses the proper viewport export API instead of metadata.other workaround
- [ ] **PWA-04**: App loads and functions fully offline after first visit (service worker caches _next/static assets and all route HTML shells)

## v1.0 Requirements (Complete)

All 39 v1.0 requirements shipped. See MILESTONES.md for details.

## Future Requirements

Deferred to future milestones. Tracked but not in current roadmap.

### Symptoms & Journaling

- **SYMP-01**: User can track withdrawal symptoms (sleep quality, anxiety, physical discomfort)
- **SYMP-02**: User can respond to "why am I taking it?" journal prompts for trigger identification

### Export & Backup

- **EXPRT-01**: User can export data to JSON file
- **EXPRT-02**: User can export summary to PDF for doctor/therapist visit

## Out of Scope

| Feature | Reason |
|---------|--------|
| User accounts / login | Local-only by design — no server, no auth |
| Cloud sync | Contradicts privacy-first philosophy |
| Social features / sharing | Kratom use carries stigma; privacy is the premise |
| Push notifications | Dose reminders are use triggers — counterproductive for reduction |
| Streak counters | Documented #1 cause of recovery app abandonment via shame spirals |
| AI-generated insights | Local-only means no API calls; rule-based insights are sufficient |
| Milestones/achievements | Removed in v1.1 — not effective; may revisit later |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| TPLN-01 | Phase 8 | Complete |
| TPLN-02 | Phase 8 | Complete |
| TPLN-03 | Phase 8 | Complete |
| TPLN-04 | Phase 8 | Complete |
| TPLN-05 | Phase 8 | Complete |
| TPLN-06 | Phase 8 | Complete |
| CAPS-01 | Phase 9 | Complete |
| CAPS-02 | Phase 9 | Complete |
| DLOG-01 | Phase 6 | Complete |
| DLOG-02 | Phase 6 | Complete |
| DLOG-03 | Phase 6 | Complete |
| DLOG-04 | Phase 6 | Complete |
| CRAV-04 | Phase 6 | Complete |
| CRAV-05 | Phase 6 | Complete |
| TDAY-05 | Phase 7 | Complete |
| TDAY-06 | Phase 7 | Complete |
| TDAY-07 | Phase 7 | Complete |
| TDAY-08 | Phase 7 | Complete |
| HIST-03 | Phase 7 | Complete |
| HIST-04 | Phase 7 | Complete |
| NAV-01 | Phase 5 | Complete |
| NAV-02 | Phase 5 | Complete |
| CLNP-01 | Phase 5 | Complete |
| CLNP-02 | Phase 5 | Complete |
| CLNP-03 | Phase 5 | Complete |
| CLNP-04 | Phase 5 | Complete |
| CLNP-05 | Phase 5 | Complete |
| PWA-01 | Phase 10 | Planned |
| PWA-02 | Phase 10 | Planned |
| PWA-03 | Phase 10 | Planned |
| PWA-04 | Phase 10 | Planned |

**Coverage:**
- v1.1 requirements: 31 total
- Mapped to phases: 31
- Unmapped: 0

---
*Requirements defined: 2026-03-10*
*Last updated: 2026-03-11 after Phase 10 planning (PWA icons and offline support)*
