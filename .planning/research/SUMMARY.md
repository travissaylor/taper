# Project Research Summary

**Project:** Taper — private kratom reduction tracker
**Domain:** Local-first health/wellness PWA (substance reduction, harm reduction framing)
**Researched:** 2026-03-09
**Confidence:** HIGH (stack, architecture); MEDIUM-HIGH (features, pitfalls)

## Executive Summary

Taper is a privacy-first, local-only kratom reduction tracker built on an existing Next.js 16 / React 19 / Tailwind 4 scaffold. The research confirms this is a well-understood problem space: a client-side data layer (IndexedDB via Dexie.js), reactive charting (Recharts), and date arithmetic (date-fns) are the right additions to the existing stack — no backend, no accounts, no third-party services of any kind. The architecture follows the standard local-first PWA pattern: server-component shells hand off to client islands that read directly from IndexedDB via reactive hooks, with a pure engine layer for business logic.

The recommended approach is to build the data foundation first (Dexie schema, storage hooks, PWA manifest), then the core logging loop (dose entry, Today screen), then onboarding with its baseline-first gate, then the taper plan engine, and finally the progress visualization layer. This order respects the feature dependency graph: the log must exist before the Today screen is meaningful, the baseline must be measured before a taper plan can be suggested, and charting is only valuable once there is history to visualize.

The dominant risks are not technical — they are UX and platform. Safari's 7-day storage eviction can silently delete all data if `navigator.storage.persist()` is not called early. Shame-inducing framing (streak counters, red over-target colors, failure language) is the #1 abandonment driver for reduction apps according to clinical literature. Goal-setting before baseline data exists leads to unrealistic targets and early dropout. These UX constraints must be treated as hard requirements, not stylistic preferences.

## Key Findings

### Recommended Stack

The existing Next.js 16 / React 19 / Tailwind 4 / TypeScript scaffold requires four new runtime libraries and a minimal PWA setup. No backend, no auth library, no API client — the entire application runs client-side.

**Core technologies (new additions):**
- **dexie ^4.3.0**: IndexedDB wrapper — primary data store for dose logs, craving logs, settings. Only IndexedDB library with first-class React hooks (`useLiveQuery`) that auto-rerender on data changes. Schema versioning handles migrations.
- **dexie-react-hooks ^4.3.0**: `useLiveQuery` hook — reactive queries bound to React components. Required alongside dexie for React integration.
- **recharts ^3.8.0**: SVG charts — weekly consumption bars, dose delay trends. React-native (not a wrapper); composable declarative API; v3 resolves React 19 peer dep issues.
- **date-fns ^4.1.0**: Date arithmetic — weekly rollups, time-since-last-dose, taper schedule math. Pure functions; tree-shakeable; v4 adds first-class timezone support.
- **PWA**: `app/manifest.ts` (built-in Next.js) + `public/sw.js` (manual service worker). No third-party PWA package needed for the local-only use case.

### Expected Features

**Must have (table stakes — launch blockers):**
- Unit configuration (grams vs capsules, capsule weight) — required before first log entry
- Dose log entry with numpad, unit toggle, < 10 seconds end-to-end
- Craving log entry (one-tap, optional intensity)
- Today screen: doses taken, total grams, time since last dose, target for the day
- Historical log view with edit and delete support
- Baseline week flow — 7 days of logging before any goals are presented
- Auto-suggested 10% weekly taper plan from measured baseline
- Soft goals (reduce amount / reduce frequency / push first dose later)
- Weekly consumption bar chart with target line
- Permanent milestones (cumulative, cannot be lost — no streak counters)
- Local-only IndexedDB storage (`navigator.storage.persist()` called on init)
- Onboarding sequence: unit config → baseline week → taper plan → goals

**Should have (competitive differentiators — add after core is stable):**
- Dose delay trend visualization (first-dose time getting later each week)
- Gentle insight/nudge cards based on actual data patterns
- Craving resistance rate display (urges resisted vs total urges)
- Mood correlation view in weekly chart

**Defer to v2+:**
- Withdrawal symptom tracker (high complexity, medical sensitivity)
- Journal prompts and trigger identification
- Local JSON export (recommended for earlier; see pitfalls)
- Customizable taper schedules beyond the 10% default

**Anti-features (deliberately excluded forever):**
- Streak counters — documented relapse driver; use permanent milestones instead
- Cloud sync / backup — contradicts local-only privacy premise
- Push notifications — dose reminders are use triggers, counterproductive for reduction
- Social features / sharing — kratom carries stigma; privacy is the product's core promise
- Abstinence/sobriety counter — binary pass/fail framing; use reduction framing instead

### Architecture Approach

The app uses a layered local-first architecture: thin server-component route shells import client islands that read from IndexedDB via reactive `useLiveQuery` hooks. All business logic (taper math, milestone detection, insight generation) lives in a pure `lib/engine.ts` with no side effects, making it independently testable. Zustand with `persist` middleware handles ephemeral UI state (unit preference, capsule weight, onboarding flag) in localStorage — not time-series data, which belongs exclusively in Dexie.

**Major components:**
1. **`lib/db.ts`** — Dexie singleton (one instance per app); tables: `doses`, `cravings`, `settings`; versioned from day 1
2. **`lib/engine.ts`** — Pure functions: `suggestWeeklyTarget`, `detectMilestones`, insight generation; no React, no db calls
3. **`lib/store.ts`** — Zustand store with `persist`: unit preference, capsule weight, onboarding completion flag
4. **`hooks/`** — `useLiveQuery` wrappers: `useTodaySummary`, `useWeeklyData`; components never query Dexie directly
5. **`components/today/`** — `TodayView` (read), `DoseLogger` (write), `CravingLogger` (write); all `"use client"`
6. **`components/onboarding/`** — `OnboardingFlow`; wizard state; gates plan creation behind baseline completion
7. **`components/progress/`** — `ProgressView`, `WeeklyChart`, `InsightsCarousel`; built last, requires data history

**Build order (dependency-driven):**
`lib/db.ts` → `lib/engine.ts` → `lib/store.ts` → `hooks/` → `components/ui/` → PWA manifest + SW → `DoseLogger` → `TodayView` → `OnboardingFlow` → `components/progress/`

### Critical Pitfalls

1. **Safari silently deletes all data after 7 days of inactivity** — Call `navigator.storage.persist()` on app init; show iOS Home Screen install prompt after first log; frame install as data protection. Failure here destroys months of user data with zero warning.

2. **SSR/hydration mismatch** — All IndexedDB and localStorage reads must happen inside `useEffect` or `useLiveQuery` (which runs client-only). Never render stored values in the initial server-rendered HTML. Use `useHasMounted` guard for Zustand persisted state.

3. **Shame-inducing framing** — No red colors for over-target values, no streak counters, no "failed," "missed," or "reset" language. Frame over-target days as data: "You took 8g vs your 6g target. Yesterday was 5g." This must be a design system constraint enforced before any progress UI is built.

4. **Goal-setting before baseline data exists** — Gate taper plan and goal-setting UI behind 7 logged days. Show a progress indicator during baseline week. Auto-calculate the suggestion from actual average, not user input. Unrealistic self-set goals lead to immediate failure and abandonment.

5. **No schema migration strategy** — Use Dexie's `version().upgrade()` from the first commit. Every schema change in every phase requires a version increment and upgrade function. Never add fields to TypeScript types without a corresponding migration.

6. **SVG chart performance at scale** — Always aggregate to daily totals before passing to Recharts. Never plot individual log entries. Lazy-load chart components with `next/dynamic({ ssr: false })`. Default view to last 4 weeks.

7. **No data export** — Local-only apps have no server backup. Export (JSON download) should be available as soon as meaningful data can accumulate — not deferred to a late phase.

## Implications for Roadmap

Based on the feature dependency graph, architecture build order, and pitfall-to-phase mapping from research:

### Phase 1: Foundation and Storage

**Rationale:** Everything depends on the database schema and storage patterns. Establishing these correctly (Dexie singleton, schema v1, `navigator.storage.persist()`, SSR patterns) prevents the highest-severity pitfalls from ever occurring. This phase has no visible UI — it's infrastructure.

**Delivers:** `lib/db.ts` with versioned schema, `lib/store.ts` with Zustand preferences, `hooks/` with `useLiveQuery` wrappers, `useHasMounted` guard, `navigator.storage.persist()` call on init, PWA manifest and service worker.

**Addresses:** Local-only storage requirement, privacy contract (no external requests, CSP header).

**Avoids:** Safari eviction (Pitfall 1), SSR/hydration mismatch (Pitfall 2), localStorage for health data (Pitfall 3), no schema migration strategy (Pitfall 4), sensitive data leaks (Pitfall 8).

**Research flag:** Standard patterns — no phase research needed. Official Dexie and Next.js docs cover this completely.

### Phase 2: Core Logging Loop

**Rationale:** The dose logger and Today screen are the primary daily interaction. They must be fast (< 10 seconds end-to-end), friction-free, and immediately useful even without a taper plan. This phase makes the app worth opening every day.

**Delivers:** Unit configuration screen, `DoseLogger` with numpad + unit toggle + optional mood tag, `CravingLogger` (one-tap), `TodayView` with running totals, historical log view with edit/delete, entry confirmation feedback.

**Addresses:** All "table stakes" features from FEATURES.md. Establishes the daily return habit.

**Avoids:** Mandatory fields beyond dose amount (kills compliance), double-logging (confirmation feedback), missing undo/edit (trust signal).

**Research flag:** Standard patterns — no phase research needed.

### Phase 3: Onboarding and Baseline Gate

**Rationale:** Onboarding must come after the logging components exist because it drives directly into the log UI. The baseline-first gate is a hard architectural requirement: no taper plan, no goal UI, and no targets should be reachable until 7 days of dose data exist. This gate prevents the premature goal-setting pitfall.

**Delivers:** `OnboardingFlow` wizard (unit config → baseline week → plan setup → goal selection), baseline progress indicator ("4 more days to unlock your plan"), taper plan auto-calculation from baseline average, soft goals UI (reduce amount / reduce frequency / push first dose later), permanent milestones (event-triggered, cumulative).

**Addresses:** Baseline week flow, taper plan suggestion, soft goals, permanent milestones — all P1 launch features.

**Avoids:** Goal-setting before baseline (Pitfall 6), unrealistic targets from user-input goals.

**Research flag:** Standard patterns — no phase research needed. The 10% taper math is simple; milestone logic is pure functions.

### Phase 4: Progress Visualization

**Rationale:** Charts are only meaningful once history exists. Building visualization last means it has real data to render from day one of development testing. This phase also requires the shame-framing constraint to be established as a design system rule before any UI is built.

**Delivers:** `ProgressView` with weekly consumption bar chart (target line overlay), dose delay trend visualization, craving resistance rate, `InsightsCarousel` with gentle nudge cards, mood correlation view.

**Addresses:** All P2 features from FEATURES.md. Makes invisible progress visible.

**Avoids:** SVG chart performance (aggregate to daily totals, lazy-load, Pitfall 7), shame framing (no red colors, no failure language, Pitfall 5), loading full history for aggregation queries (date-indexed Dexie queries only).

**Research flag:** May benefit from phase research into Recharts aggregation patterns and `next/dynamic` with chart libraries, particularly the data pipeline from `useLiveQuery` → `engine.ts` → chart props.

### Phase 5: PWA Polish and Data Export

**Rationale:** PWA installability and data export are both "must address early" per pitfall research, but their polish (iOS-specific install prompt, service worker update banner, export UX) belongs after the core experience is stable.

**Delivers:** iOS-specific install prompt (shown after first log, with data protection framing), service worker update notification (`skipWaiting()` + "update available" banner), JSON export (all doses, cravings, settings — human-readable), "Last exported X days ago" nudge in settings.

**Addresses:** PWA installability on iOS and Android; data backup escape hatch for local-only users.

**Avoids:** iOS install friction (Pitfall 11), service worker stale sessions (Pitfall 9), no data export leaving users trapped (Pitfall 10).

**Research flag:** iOS PWA install detection (user agent sniffing) may benefit from a targeted research spike to confirm the current best practice for iOS Safari detection in 2026.

### Phase Ordering Rationale

- **Storage before UI:** The Dexie schema is the foundation everything else writes to. Getting versioning right from the start prevents the highest-cost migration debt.
- **Logging before visualization:** Charts have nothing to show without logged data. The daily logging loop is also the primary retention mechanism — it must work perfectly before progress screens matter.
- **Onboarding after logging components exist:** The onboarding flow imports and uses the dose logger; it cannot be built before its dependencies.
- **Shame constraint before progress UI:** The design system rule banning streak counters, red over-target colors, and failure language must be documented and enforced before Phase 4 begins. It is harder to remove shame framing after it ships than to prohibit it upfront.
- **PWA polish last:** Install prompts and service worker updates are higher-value when the app already provides daily value. Prompting installation on a day-1 empty app is counterproductive.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 4 (Progress Visualization):** Recharts with `next/dynamic` + `ssr: false`, aggregation pipeline from Dexie `useLiveQuery` through `engine.ts` to chart props — the integration between reactive queries and chart rendering is the most novel combination in this stack.
- **Phase 5 (PWA Polish):** iOS Safari user-agent detection for install prompt targeting; `ServiceWorkerRegistration.waiting` event pattern for update banners — platform-specific details that shift frequently.

Phases with standard patterns (skip research-phase):
- **Phase 1 (Foundation):** Dexie singleton + schema versioning is thoroughly documented in official Dexie docs. `navigator.storage.persist()` is a one-liner.
- **Phase 2 (Core Logging):** Numpad UI, Dexie writes, `useLiveQuery` reads — all covered by official docs and established patterns.
- **Phase 3 (Onboarding):** Multi-step wizard with Zustand state + Dexie reads for baseline calculation. Standard React patterns throughout.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | All four libraries verified against npm and official documentation. Version compatibility with React 19 confirmed. PWA approach matches official Next.js guide updated 2026-02-27. |
| Features | HIGH (core UX) / MEDIUM (clinical nuances) | Table-stakes features derived from competitor analysis and harm reduction literature. 10% taper rate is clinical consensus. Streak anti-pattern backed by Smashing Magazine UX research and clinical relapse literature. |
| Architecture | HIGH | Patterns verified against official Next.js App Router docs, Dexie React tutorial, and Zustand persist documentation. Anti-patterns explicitly documented. |
| Pitfalls | HIGH (technical) / MEDIUM (UX psychology) | Technical pitfalls (Safari eviction, SSR mismatch, localStorage limits) backed by official WebKit and Next.js documentation. UX pitfalls backed by peer-reviewed clinical literature and app abandonment research. |

**Overall confidence:** HIGH

### Gaps to Address

- **Timezone handling at midnight boundary:** date-fns v4 handles timezones via `@date-fns/tz`, but whether "today's doses" queries at midnight need explicit timezone handling depends on user behavior. Defer to implementation — add `@date-fns/tz` if users report midnight boundary bugs.
- **iOS Safari version floor:** Safari's `navigator.storage.persist()` support and ITP behavior varies by iOS version. Research assumed modern iOS (17+). Users on older iOS may need a different fallback message.
- **Recharts v3 + React 19 peer deps:** Research flagged a potential `react-is` version conflict in Recharts 3.x. Verify during Phase 4 implementation with `pnpm why react-is`.
- **`next-pwa` / Turbopack compatibility:** The existing Next.js 16 scaffold may use Turbopack. Serwist (if added later) requires explicit Turbopack configuration via `@serwist/turbopack`. Verify build mode before adding any SW tooling.
- **Data export format validation:** The research recommends JSON export in Phase 5, but the exact schema for export (does it mirror the Dexie table shape exactly, or is it a more human-friendly format?) needs a design decision during that phase's planning.

## Sources

### Primary (HIGH confidence)
- [Dexie.js official site](https://dexie.org/) — library overview, hooks API, React tutorial, schema versioning, singleton pattern
- [Next.js PWA Official Guide](https://nextjs.org/docs/app/guides/progressive-web-apps) — manifest setup, service worker, install prompt (updated 2026-02-27)
- [Next.js Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components) — "use client" boundary rules
- [Next.js Hydration Error Documentation](https://nextjs.org/docs/messages/react-hydration-error) — SSR mismatch causes and fixes
- [WebKit: Updates to Storage Policy (Safari ITP)](https://webkit.org/blog/14403/updates-to-storage-policy/) — 7-day eviction behavior
- [MDN: Storage quotas and eviction criteria](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) — `navigator.storage.persist()`
- [National Harm Reduction Coalition: Principles of Harm Reduction](https://harmreduction.org/about-us/principles-of-harm-reduction/) — framing and UX principles

### Secondary (MEDIUM confidence)
- [Smashing Magazine: Designing A Streak System (Feb 2026)](https://www.smashingmagazine.com/2026/02/designing-streak-system-ux-psychology/) — streak anti-pattern evidence
- [JMIR: When and Why Adults Abandon Lifestyle Mobile Apps (2024)](https://www.jmir.org/2024/1/e56897) — app abandonment triggers
- [PMC: Craving-Manager App RCT](https://pmc.ncbi.nlm.nih.gov/articles/PMC10226427/) — craving tracking clinical evidence
- [NRAES: How to Taper Off Kratom Safely](https://www.nraes.org/how-to-taper-off-kratom-safely/) — 10% weekly reduction as clinical standard
- [Zustand persist middleware in Next.js](https://dev.to/abdulsamad/how-to-use-zustands-persist-middleware-in-nextjs-4lb5) — hydration mismatch patterns
- [Recharts releases (GitHub)](https://github.com/recharts/recharts/releases) — v3.8.0 React 19 compatibility

### Tertiary (LOW confidence — needs validation during implementation)
- [Dexie.js + Next.js integration (Medium)](https://medium.com/dexie-js/dexie-js-next-js-fd15556653e6) — useLiveQuery client-only behavior in App Router
- [LogRocket: Next.js 16 PWA offline support](https://blog.logrocket.com/nextjs-16-pwa-offline-support/) — third-party, may not reflect latest Next.js behavior
- [MagicBell: PWA iOS limitations and Safari support](https://www.magicbell.com/blog/pwa-ios-limitations-safari-support-complete-guide) — iOS-specific install prompt patterns

---
*Research completed: 2026-03-09*
*Ready for roadmap: yes*
