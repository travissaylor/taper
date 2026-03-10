---
phase: 01-foundation
plan: 01
subsystem: database
tags: [dexie, indexeddb, zustand, vitest, fake-indexeddb, local-first, testing]

# Dependency graph
requires: []
provides:
  - Dexie TaperDB singleton with typed EntityTable for doses, cravings, settings
  - Zustand usePreferences store with persist middleware (taper-preferences in localStorage)
  - useHasMounted SSR safety hook for persisted Zustand reads
  - Vitest test infrastructure with jsdom environment and @ path alias
  - Unit tests for all DB CRUD operations and Zustand store setters
affects:
  - 01-02 (PWA manifest, service worker, AppInit — will use db and store)
  - all future phases (data contracts established here)

# Tech tracking
tech-stack:
  added:
    - dexie 4.3.0 (IndexedDB wrapper with EntityTable TypeScript pattern)
    - dexie-react-hooks 4.2.0 (useLiveQuery for future reactive components)
    - zustand 5.0.11 (state management with persist middleware)
    - vitest 4.0.18 (test runner with jsdom environment)
    - fake-indexeddb 6.2.5 (IndexedDB polyfill for Node.js tests)
    - "@testing-library/react 16.3.2"
    - "@testing-library/jest-dom 6.9.1"
    - "@vitest/coverage-v8 4.0.18"
  patterns:
    - Dexie EntityTable pattern for typed IndexedDB (not class extension)
    - Zustand persist with createJSONStorage(() => localStorage)
    - TDD Red-Green cycle for all data layer code
    - ISO 8601 string timestamps for all DB records (timezone safety)

key-files:
  created:
    - src/lib/db.ts
    - src/lib/store.ts
    - src/hooks/useHasMounted.ts
    - src/lib/db.test.ts
    - src/lib/store.test.ts
    - vitest.config.ts
  modified:
    - package.json

key-decisions:
  - "Use Dexie EntityTable<T,K> pattern (not class extension) — cleaner TypeScript inference in Dexie 4"
  - "All timestamps stored as ISO 8601 strings — lexicographic ordering is correct for ISO 8601, avoids Date object cross-browser issues"
  - "Index timestamp on doses and cravings for date-range queries; index unit on doses as secondary filter; do not over-index"
  - "Zustand persist stored in localStorage (taper-preferences key); dose/craving records always go in IndexedDB, never localStorage"

patterns-established:
  - "Pattern: DB singleton — new Dexie('TaperDB') exported once from src/lib/db.ts; never instantiate again"
  - "Pattern: SSR guard — use useHasMounted() before reading any persisted Zustand state in components"
  - "Pattern: Test isolation — fake-indexeddb/auto imported at top of db.test.ts; tables cleared in beforeEach"

requirements-completed: [DATA-01, DATA-02, DATA-03]

# Metrics
duration: 2min
completed: 2026-03-10
---

# Phase 1 Plan 01: Local-First Data Layer Summary

**Dexie 4 TaperDB with typed doses/cravings/settings tables, Zustand persist store for unit preferences, useHasMounted SSR hook, and Vitest test infrastructure — 12 tests passing**

## Performance

- **Duration:** 2 min
- **Started:** 2026-03-10T03:15:31Z
- **Completed:** 2026-03-10T03:17:14Z
- **Tasks:** 2
- **Files modified:** 7

## Accomplishments
- Installed Dexie 4.3.0, dexie-react-hooks 4.2.0, and Zustand 5.0.11 — the full local-first data stack
- Created Dexie TaperDB singleton with EntityTable pattern for doses, cravings, and settings tables with correct indexes
- Created Zustand usePreferences store with persist middleware, storing to localStorage under 'taper-preferences' key
- Created useHasMounted SSR safety hook to prevent hydration mismatches when reading persisted state
- Set up Vitest with jsdom environment, fake-indexeddb for Node.js testing, and @ path alias
- 12 tests passing: 7 for DB CRUD and timestamp range queries, 5 for store state and setters

## Task Commits

Each task was committed atomically:

1. **Task 1: Install dependencies and set up test infrastructure** - `df04ccb` (chore)
2. **Task 2: Create Dexie database, Zustand store, useHasMounted hook, and tests** - `5ec9f2f` (feat)

_Note: Task 2 used TDD (RED failing tests first, then GREEN source implementation)_

## Files Created/Modified
- `src/lib/db.ts` - Dexie TaperDB singleton; exports db, Dose, Craving, Setting types
- `src/lib/store.ts` - Zustand usePreferences with persist; exports usePreferences and Unit type
- `src/hooks/useHasMounted.ts` - SSR safety hook returning boolean; returns false on first render, true after mount
- `src/lib/db.test.ts` - 7 tests: dose CRUD, craving CRUD, settings put/get, timestamp range query
- `src/lib/store.test.ts` - 5 tests: initial state defaults, setUnit, setCapsuleWeight, setOnboardingComplete
- `vitest.config.ts` - Vitest config with jsdom environment and @ path alias
- `package.json` - Added test/test:watch scripts and all new dependencies

## Decisions Made
- Used Dexie EntityTable pattern (not class extension) — the modern Dexie 4 approach with cleaner TypeScript inference
- All timestamps stored as ISO 8601 strings — lexicographic ordering is correct for ISO 8601, avoids Date object cross-browser serialization issues
- Indexed timestamp on doses and cravings for date-range queries; indexed unit on doses as a secondary filter; avoided over-indexing to preserve write performance
- Zustand persist configured with createJSONStorage(() => localStorage) and key 'taper-preferences'

## Deviations from Plan

None — plan executed exactly as written.

## Issues Encountered
- Vitest exits with code 1 when no test files found (before Task 2 tests existed) — this is expected behavior, not an error. The Task 1 verification target was functional vitest installation, which was confirmed by the clean import of the vitest binary.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness
- Data contracts established: all subsequent phases can import from `@/lib/db` and `@/lib/store`
- Test infrastructure ready: `pnpm test` runs full suite in ~400ms
- Remaining Phase 1 work: AppInit component (navigator.storage.persist + SW registration), PWA manifest, service worker

## Self-Check: PASSED

All files verified present. All commits verified in git history.

---
*Phase: 01-foundation*
*Completed: 2026-03-10*
