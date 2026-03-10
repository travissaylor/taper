# Stack Research

**Domain:** Local-only health/wellness PWA — dose logging, craving tracking, progress charts
**Researched:** 2026-03-09
**Confidence:** MEDIUM-HIGH (versions verified via web search; npm pages 403'd so exact peer dep strings from docs not directly confirmed)

## Context

This document covers only the **additive libraries** needed for the tracker milestone. The existing stack — Next.js 16.1.6, React 19.2.3, Tailwind CSS 4.2.1, TypeScript 5.9.3, pnpm — is already in place and not reconsidered here.

---

## Recommended Stack

### Core Technologies (new additions)

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| dexie | ^4.3.0 | IndexedDB wrapper — primary data store for dose and craving logs | The only IndexedDB library with first-class React hooks (`useLiveQuery`) that auto-rerenders on data changes. Schema versioning handles migrations. Reactive by default, so Today and Progress screens update live without manual state syncing. |
| dexie-react-hooks | ^4.3.0 | `useLiveQuery` hook — reactive queries bound to React components | Ships separately but required for React integration. Provides Suspense-compatible `useSuspendingLiveQuery` for future use. |
| recharts | ^3.8.0 | SVG charts — weekly consumption bars, dose delay trends, craving resistance rate | React-native (not a wrapper). Composable declarative API fits the project's component model. v3 rewrote state management; actively maintained with 3.6M weekly downloads. Works correctly with React 19 in the 3.x line without `react-is` overrides. |
| date-fns | ^4.1.0 | Date arithmetic — weekly rollups, "time since last dose", taper schedule math | Pure functions tree-shake to near-zero; only import what you use. v4 adds first-class timezone support built-in (no plugin). Functional style integrates cleanly with TypeScript. No class instances to serialize/deserialize. |

### PWA Support

| Approach | Rationale |
|----------|-----------|
| `app/manifest.ts` (built-in Next.js) | Native App Router support — zero extra dependency. Covers installability on Android Chrome and iOS Safari (manual Add to Home Screen). This is sufficient for the local-only, no-push-notifications use case. |
| `public/sw.js` (manual service worker) | The official Next.js PWA guide (updated 2026-02-27) demonstrates a hand-rolled service worker for offline support. For a local-only app, a minimal cache-first SW covering the app shell is all that's needed. |
| `@serwist/next` (optional, v9.5.4+) | Add only if robust offline caching becomes a requirement. Serwist 9 supports Turbopack via `@serwist/turbopack`. **Do not add speculatively** — the manifest + manual SW covers the MVP install prompt and basic offline shell without the webpack/Turbopack complexity. |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `@date-fns/tz` | ^1.x | Explicit timezone handling for date-fns v4 | Add only if users in non-local timezones report midnight boundary bugs. Deferrable. |

---

## Installation

```bash
# Core tracker dependencies
pnpm add dexie dexie-react-hooks recharts date-fns

# No dev-only additions needed — TypeScript types ship with all four packages
```

PWA manifest (no install needed — add `app/manifest.ts` and `public/sw.js` manually):

```bash
# Generate icons (one-time, not a runtime dependency)
pnpm add -D sharp
# Use next/image or a favicon generator to produce 192x192 and 512x512 PNGs
```

---

## Alternatives Considered

| Recommended | Alternative | Why Not |
|-------------|-------------|---------|
| dexie | `localStorage` | localStorage is synchronous, blocks the main thread, has a 5MB hard cap, and has no query or indexing capability. A dose log with timestamps needs date-range queries — localStorage cannot do this cleanly. |
| dexie | `idb-keyval` | idb-keyval is ideal for simple key-value preferences (capsule weight config, onboarding state). Use it for those. Do not use it as the primary log store — it opens a new transaction per operation and lacks query/index support for date-range aggregations. |
| dexie | `localforage` | localforage falls back to localStorage and lacks IndexedDB schema versioning. The dose log schema will evolve; versioned migrations are necessary. |
| recharts | Chart.js / react-chartjs-2 | Chart.js is a canvas-based imperative library wrapped for React. Requires refs and effect hooks to interact with it, which fights React's data model. SVG-based recharts composes naturally with JSX. |
| recharts | Nivo | Nivo is beautiful but significantly heavier. Overkill for 3-4 chart types in a wellness app. |
| recharts | Victory | Victory has fewer weekly downloads (272K vs 3.6M), slower release cadence, and the API is more verbose for the simple line/bar types needed here. |
| date-fns | dayjs | dayjs's chainable API is friendlier for Moment.js migrants but less tree-shakeable. date-fns functional style is easier to test (pure functions) and aligns better with the project's TypeScript/functional patterns. |
| date-fns | Luxon | Luxon is excellent but heavier than needed. This app's date math is straightforward: weekly rollups, time deltas, day-of-week grouping. date-fns covers all of it with smaller output. |
| date-fns | Native `Intl` / `Date` | Viable for simple formatting, but date arithmetic (add weeks, start-of-week, diff in hours) requires enough boilerplate that a library pays for itself immediately. |
| Manual SW | `@serwist/next` | Serwist adds webpack/Turbopack build complexity. The official Next.js docs (2026-02-27) show a working manual SW for this exact use case. Add serwist only if offline caching of dynamic IndexedDB data becomes a requirement. |

---

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| `moment` | Deprecated by its own maintainers. 300KB+ bundle. No tree-shaking. | `date-fns` |
| `react-chartjs-2` | Canvas-based wrapper that fights React's component model; imperative refs required for interaction | `recharts` |
| `localforage` | No schema versioning, localStorage fallback, no indexing | `dexie` |
| `@ducanh2912/next-pwa` | Fork of unmaintained `next-pwa`; superseded by Serwist | Manual SW or `@serwist/next` |
| `next-pwa` (original) | Unmaintained since 2022 | Manual SW or `@serwist/next` |
| `react-use-local-storage` / similar hooks | Wrappers around localStorage — same 5MB cap and sync blocking problems. Dose logs will exceed this over weeks of tracking. | `dexie` |

---

## Stack Patterns by Variant

**For dose/craving log storage (structured, queryable):**
- Use `dexie` with a versioned schema
- Define tables: `doses`, `cravings`, `settings`
- Use `useLiveQuery` for all read operations in components — this gives free reactivity

**For simple app preferences (capsule weight, onboarding flag, taper target):**
- Use `idb-keyval` (tiny, zero config) OR a `dexie` settings table
- Prefer the dexie settings table to keep all persistence in one place

**For charts:**
- Use `recharts` `<ResponsiveContainer>` wrapping `<BarChart>` / `<LineChart>` / `<AreaChart>`
- All chart data should come from `useLiveQuery` aggregations, not derived state

**For date math:**
- Use `date-fns` functions: `startOfWeek`, `eachDayOfInterval`, `differenceInHours`, `addWeeks`, `format`
- Never store formatted strings in the database — store Unix timestamps or ISO strings, format at render time

---

## Version Compatibility

| Package | Compatible With | Notes |
|---------|-----------------|-------|
| dexie ^4.3.0 | React 19.x | No peer dep conflicts; dexie has no React peer dependency itself |
| dexie-react-hooks ^4.3.0 | React 19.x | Matches dexie major version |
| recharts ^3.8.0 | React 19.x | v3.x line resolved React 19 peer dep issues that affected 2.x; verify `react-is` is not pulled in at wrong version |
| date-fns ^4.1.0 | TypeScript 5.x | Ships its own types; no `@types/date-fns` needed |

---

## Sources

- [Dexie.js official site](https://dexie.org/) — library overview and hooks documentation
- [dexie npm page](https://www.npmjs.com/package/dexie) — version 4.3.0 confirmed current (published 3 months ago as of March 2026)
- [dexie useLiveQuery docs](https://dexie.org/docs/dexie-react-hooks/useLiveQuery()) — React hook API reference
- [recharts releases](https://github.com/recharts/recharts/releases) — version 3.8.0 confirmed latest (published ~1 day ago as of March 2026)
- [recharts 3.0 migration guide](https://github.com/recharts/recharts/wiki/3.0-migration-guide) — breaking changes from 2.x
- [recharts React 19 issue #4558](https://github.com/recharts/recharts/issues/4558) — React 19 compatibility status
- [date-fns npm](https://www.npmjs.com/package/date-fns) — version 4.1.0 confirmed latest
- [date-fns v4 announcement](https://date-fns.org/) — first-class timezone support in v4
- [Next.js PWA guide](https://nextjs.org/docs/app/guides/progressive-web-apps) — official guide updated 2026-02-27; recommends manual SW, mentions Serwist as optional
- [@serwist/next npm](https://www.npmjs.com/package/@serwist/next) — version 9.5.4 confirmed latest
- [@serwist/turbopack npm](https://www.npmjs.com/package/@serwist/turbopack) — Turbopack support confirmed in Serwist 9
- [LogRocket: Next.js 16 PWA offline support](https://blog.logrocket.com/nextjs-16-pwa-offline-support/) — MEDIUM confidence (third-party, recent)
- [npm-compare: dexie vs idb-keyval vs localforage](https://npm-compare.com/dexie,idb-keyval,localforage) — tradeoff reference

---

*Stack research for: local-only kratom reduction tracker (dose logging, craving tracking, progress charts, PWA)*
*Researched: 2026-03-09*
