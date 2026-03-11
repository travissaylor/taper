---
phase: 10-pwa-icons-favicon-and-offline-support-with-iphone-focus
plan: 02
subsystem: pwa
tags: [service-worker, offline, cache-api, vitest, pwa]

# Dependency graph
requires:
  - phase: 10-pwa-icons-favicon-and-offline-support-with-iphone-focus
    provides: sw.js shell caching foundation

provides:
  - Service worker with cache-first strategy for _next/static/ assets
  - Network-first with cache fallback for HTML navigation
  - All 4 app routes cached on install for offline navigation
  - Unit tests verifying all SW fetch handler strategies

affects:
  - offline-support
  - pwa-functionality

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Cache-first for static assets: check cache first, fetch+store on miss"
    - "Network-first for HTML: try network, fall back to cached shell on failure"
    - "SW unit testing: load sw.js via new Function() with mocked self/caches/fetch"

key-files:
  created:
    - src/components/__tests__/sw.test.ts
  modified:
    - public/sw.js

key-decisions:
  - "SW unit testing approach: evaluate sw.js via new Function('self','caches','fetch', source) to inject mocks into SW scope"
  - "Cache version incremented to taper-shell-v2 for clean cache invalidation on deploy"
  - "SHELL_URLS expanded from 2 to 4 routes (added /history and /progress)"

patterns-established:
  - "SW test pattern: loadSW() helper captures handlers via mocked self.addEventListener, tests invoke captured handlers directly"

requirements-completed: [PWA-04]

# Metrics
duration: 5min
completed: 2026-03-11
---

# Phase 10 Plan 02: Expanded Service Worker Offline Support Summary

**Cache-first _next/static strategy and network-first HTML navigation added to sw.js with 10-test vitest suite covering all fetch handler paths**

## Performance

- **Duration:** 5 min
- **Started:** 2026-03-11T21:34:52Z
- **Completed:** 2026-03-11T21:39:30Z
- **Tasks:** 2 (TDD: RED commit + GREEN commit)
- **Files modified:** 2

## Accomplishments
- Added 10 unit tests covering all 8 SW behaviors (install caching, activate cleanup, cache-first static, runtime caching, network-first HTML, non-GET skip, HMR skip, icon/manifest cache-first)
- Expanded sw.js with 3-strategy fetch handler: cache-first for _next/static, cache-first for icons/manifest, network-first for navigation
- Incremented CACHE_NAME to taper-shell-v2 and SHELL_URLS to all 4 app routes
- Full test suite (154 tests) and production build both pass

## Task Commits

Each task was committed atomically:

1. **Task 1: Create SW unit tests (RED)** - `16e9394` (test)
2. **Task 2: Expand sw.js with _next/static caching (GREEN)** - `0ee9b5f` (feat)

_Note: TDD task — RED commit has failing tests, GREEN commit makes them pass_

## Files Created/Modified
- `src/components/__tests__/sw.test.ts` — 10 unit tests for SW fetch handler strategies using new Function() mock injection
- `public/sw.js` — Expanded from simple cache-first to 3-strategy handler; version incremented to v2; SHELL_URLS expanded to 4 routes

## Decisions Made
- SW unit testing: The service worker runs in ServiceWorkerGlobalScope (not jsdom), so tests load sw.js source via `new Function('self', 'caches', 'fetch', swSource)` to inject mock objects into the SW's scope. This allows capturing registered event handlers and invoking them directly with mock events.
- Cache version incremented from v1 to v2 to ensure stale _next/static assets from the old cache are purged on first activation of the updated SW.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
- Initial test file had incorrect relative path (`../../../../public/sw.js` instead of `../../../public/sw.js`) — fixed immediately before first run.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- Service worker now provides genuine offline support: app loads fully offline after first visit
- All 4 routes navigable offline via cached HTML shells
- Static JS/CSS assets (under _next/static/) cached on first visit for subsequent offline use
- Phase 10 (PWA icons, favicon, and offline support) is now complete

---
*Phase: 10-pwa-icons-favicon-and-offline-support-with-iphone-focus*
*Completed: 2026-03-11*
