# Requirements: Taper

**Defined:** 2026-03-09
**Core Value:** Every interaction makes logging a dose or craving take less than 10 seconds, so the user actually does it — because consistent tracking is what makes gradual reduction work.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Data Foundation

- [x] **DATA-01**: All user data stored locally via IndexedDB (no server, no accounts, no analytics)
- [x] **DATA-02**: User can configure preferred unit (grams or capsules) during onboarding
- [x] **DATA-03**: User can set capsule weight for gram conversion (e.g., "my capsules are ~0.5g each")
- [x] **DATA-04**: App requests persistent storage to prevent browser eviction (Safari ITP mitigation)

### Dose Logging

- [x] **DOSE-01**: User can log a dose with amount via numpad-style entry in under 10 seconds
- [x] **DOSE-02**: Dose unit (grams/capsules) remembered from last entry
- [x] **DOSE-03**: Dose time auto-fills to now but is editable
- [x] **DOSE-04**: User can optionally add a one-tap mood tag (rough/okay/good) to a dose
- [x] **DOSE-05**: User sees visual confirmation after logging a dose
- [x] **DOSE-06**: User can edit a previously logged dose
- [x] **DOSE-07**: User can delete a previously logged dose

### Craving Tracking

- [x] **CRAV-01**: User can log a craving (urge felt but resisted) with one tap
- [x] **CRAV-02**: User can optionally rate craving intensity (1-5)
- [x] **CRAV-03**: Craving logs are tracked separately from dose logs

### Today Screen

- [x] **TDAY-01**: User sees doses taken today vs daily target on a single screen
- [x] **TDAY-02**: User sees running total (grams or capsules) for today
- [x] **TDAY-03**: User sees time since last dose
- [x] **TDAY-04**: User can access dose log and craving log from the today screen

### Onboarding

- [x] **ONBD-01**: New user goes through onboarding: unit config → baseline week → taper plan → soft goals
- [x] **ONBD-02**: Baseline week: user logs naturally for 5-7 days with no goals or targets shown
- [x] **ONBD-03**: App clearly communicates baseline purpose ("learning your pattern")
- [x] **ONBD-04**: After baseline, app suggests taper schedule based on ~10% weekly reduction from average
- [x] **ONBD-05**: User can accept, adjust, or ignore the suggested taper plan

### Taper Plan & Goals

- [x] **PLAN-01**: User can set a soft goal: reduce total daily amount
- [x] **PLAN-02**: User can set a soft goal: reduce number of doses per day
- [x] **PLAN-03**: User can set a soft goal: push first dose later each day
- [x] **PLAN-04**: Goals are framed as directional progress, not binary pass/fail

### Progress Visualization

- [x] **PROG-01**: User sees weekly bar chart of total daily consumption with downward trend visible
- [x] **PROG-02**: User sees dose delay chart: average time of first dose trending later
- [x] **PROG-03**: User sees craving resistance rate (cravings logged vs doses taken ratio)
- [x] **PROG-04**: Progress framing uses "lightest week" / "best day" language, never shame

### Milestones

- [x] **MILE-01**: User earns permanent milestones that cannot be lost (not streak counters)
- [x] **MILE-02**: Milestones based on cumulative facts (e.g., "first day under 10g", "first time waiting until noon")
- [x] **MILE-03**: A bad day does not erase any earned milestone

### Insights

- [x] **INSI-01**: User sees gentle insight cards based on their data patterns
- [x] **INSI-02**: Insights include time-of-day patterns, dose delay improvements, weekly comparisons
- [x] **INSI-03**: Insights show graceful empty state when insufficient data (<7 days)

### History

- [x] **HIST-01**: User can view chronological log of all doses and cravings
- [x] **HIST-02**: User can edit or delete any historical entry

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Symptoms & Journaling

- **SYMP-01**: User can track withdrawal symptoms (sleep quality, anxiety, physical discomfort)
- **SYMP-02**: User can respond to "why am I taking it?" journal prompts for trigger identification

### Export & Backup

- **EXPRT-01**: User can export data to JSON file
- **EXPRT-02**: User can export summary to PDF for doctor/therapist visit

### Advanced Taper

- **TAPR-01**: User can create customizable taper schedules beyond the default 10%
- **TAPR-02**: User can set daily target reminders ("your target today is ≤ 8g")

## Out of Scope

| Feature | Reason |
|---------|--------|
| User accounts / login | Local-only by design — no server, no auth |
| Cloud sync | Contradicts privacy-first philosophy |
| Social features / sharing | Kratom use carries stigma; privacy is the premise |
| Push notifications / dose reminders | Dose reminders are use triggers — counterproductive for reduction |
| Streak counters | Documented #1 cause of recovery app abandonment via shame spirals |
| Abstinence framing / sobriety counter | Tapering is gradual reduction, not zero-date; binary framing punishes progress |
| AI-generated insights | Local-only means no API calls; rule-based insights are sufficient |
| Mandatory fields beyond amount | Every required field is a barrier to logging; optional fields preserve compliance |
| Medication reminders | Scope creep into different product category |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| DATA-01 | Phase 1 | Complete |
| DATA-02 | Phase 1 | Complete |
| DATA-03 | Phase 1 | Complete |
| DATA-04 | Phase 1 | Complete |
| DOSE-01 | Phase 2 | Complete |
| DOSE-02 | Phase 2 | Complete |
| DOSE-03 | Phase 2 | Complete |
| DOSE-04 | Phase 2 | Complete |
| DOSE-05 | Phase 2 | Complete |
| DOSE-06 | Phase 2 | Complete |
| DOSE-07 | Phase 2 | Complete |
| CRAV-01 | Phase 2 | Complete |
| CRAV-02 | Phase 2 | Complete |
| CRAV-03 | Phase 2 | Complete |
| TDAY-01 | Phase 2 | Complete |
| TDAY-02 | Phase 2 | Complete |
| TDAY-03 | Phase 2 | Complete |
| TDAY-04 | Phase 2 | Complete |
| HIST-01 | Phase 2 | Complete |
| HIST-02 | Phase 2 | Complete |
| ONBD-01 | Phase 3 | Complete |
| ONBD-02 | Phase 3 | Complete |
| ONBD-03 | Phase 3 | Complete |
| ONBD-04 | Phase 3 | Complete |
| ONBD-05 | Phase 3 | Complete |
| PLAN-01 | Phase 3 | Complete |
| PLAN-02 | Phase 3 | Complete |
| PLAN-03 | Phase 3 | Complete |
| PLAN-04 | Phase 3 | Complete |
| MILE-01 | Phase 3 | Complete |
| MILE-02 | Phase 3 | Complete |
| MILE-03 | Phase 3 | Complete |
| PROG-01 | Phase 4 | Complete |
| PROG-02 | Phase 4 | Complete |
| PROG-03 | Phase 4 | Complete |
| PROG-04 | Phase 4 | Complete |
| INSI-01 | Phase 4 | Complete |
| INSI-02 | Phase 4 | Complete |
| INSI-03 | Phase 4 | Complete |

**Coverage:**
- v1 requirements: 39 total
- Mapped to phases: 39
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-09*
*Last updated: 2026-03-09 after roadmap creation*
