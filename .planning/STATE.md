# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-09)

**Core value:** Every interaction makes logging a dose or craving take less than 10 seconds, so the user actually does it — because consistent tracking is what makes gradual reduction work.
**Current focus:** Phase 1 — Foundation

## Current Position

Phase: 1 of 4 (Foundation)
Plan: 0 of ? in current phase
Status: Ready to plan
Last activity: 2026-03-09 — Roadmap created

Progress: [░░░░░░░░░░] 0%

## Performance Metrics

**Velocity:**
- Total plans completed: 0
- Average duration: —
- Total execution time: —

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| - | - | - | - |

**Recent Trend:**
- Last 5 plans: —
- Trend: —

*Updated after each plan completion*

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

- No streak counters — shame spirals are the #1 relapse driver; use permanent milestones instead
- Baseline gate — no taper plan or goals visible until 7 days of dose data exist
- Local-only storage — IndexedDB via Dexie; no server, no auth, no analytics
- Call `navigator.storage.persist()` on init to prevent Safari ITP silent eviction

### Pending Todos

None yet.

### Blockers/Concerns

- Safari ITP: `navigator.storage.persist()` must be called in Phase 1 — highest-severity pitfall
- SSR/hydration: all IndexedDB reads must use `useEffect` or `useLiveQuery`; use `useHasMounted` guard for Zustand persisted state
- Phase 4 may need targeted research: Recharts + `next/dynamic` + `ssr: false` aggregation pipeline
- Phase 4: confirm Recharts v3 + React 19 peer dep (`pnpm why react-is`) before charting work begins

## Session Continuity

Last session: 2026-03-09
Stopped at: Roadmap created, STATE.md initialized — ready to plan Phase 1
Resume file: None
