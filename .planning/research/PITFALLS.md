# Pitfalls Research

**Domain:** Local-first substance reduction / health tracking PWA (Next.js)
**Researched:** 2026-03-09
**Confidence:** MEDIUM-HIGH (core technical pitfalls HIGH; UX psychology MEDIUM based on clinical literature and analogous app research)

---

## Critical Pitfalls

### Pitfall 1: Safari Silently Deletes All Data After 7 Days of Inactivity

**What goes wrong:**
Safari's Intelligent Tracking Prevention (ITP) deletes all IndexedDB, localStorage, and Cache API data for any origin that has not received user interaction in the past 7 days. All data is erased at once — not pruned. A user who logs doses daily for two weeks, then skips a week, returns to find their entire history gone. For a reduction tracker, this is catastrophic: losing baseline data and progress history destroys the core value of the app.

**Why it happens:**
Developers test on Chrome or Firefox where this behavior does not exist. Safari's eviction is silent — no warning is shown to the user, no error is thrown to the app. Most developers are unaware the behavior applies to all browser storage, not just cookies.

**How to avoid:**
- Call `navigator.storage.persist()` during app initialization and prompt the user to approve it. This opts the origin into "persistent" storage that is exempt from ITP eviction.
- Encourage users to install the PWA to their iOS Home Screen. Home Screen PWAs are treated as installed apps by iOS and are not subject to the 7-day eviction rule.
- Show a clear onboarding message on iOS: "Install this app to your Home Screen to protect your data."
- Display a banner re-prompting persistence if `navigator.storage.persisted()` returns `false` on subsequent visits.

**Warning signs:**
- Not calling `navigator.storage.persist()` anywhere in the codebase.
- No user-facing prompt about Home Screen installation on iOS.
- Testing exclusively on Chrome/Firefox/desktop.

**Phase to address:** Data storage foundation phase (earliest phase that introduces IndexedDB writes).

---

### Pitfall 2: SSR/Hydration Mismatch When Accessing localStorage or IndexedDB on Mount

**What goes wrong:**
Next.js App Router renders components on the server first. Any component that reads from `localStorage` or IndexedDB during its initial render will produce HTML on the server (where these APIs don't exist) that differs from what the client renders after hydration. This causes React hydration errors, console noise in development, and — critically — flickering or incorrect state shown to the user (e.g., today's dose count flashing from 0 to the real value).

**Why it happens:**
Developers familiar with client-only React apps forget that Next.js renders server-side first. Accessing `window`, `localStorage`, or IndexedDB at the top level of a component or in a non-effect hook breaks SSR.

**How to avoid:**
- All storage reads must happen inside `useEffect` (runs client-only) or behind dynamic imports with `{ ssr: false }`.
- Use a loading/skeleton state for any component that depends on stored data, so the server and client initial renders both show "loading" rather than mismatched data.
- Never render stored values (dose counts, today's log, targets) in the initial server-rendered HTML.
- Prefer `use client` components for any page that reads health data — but still defer the actual data read to `useEffect`.

**Warning signs:**
- `window is not defined` errors in build logs or server logs.
- React hydration warnings in development console.
- Data counts flickering from 0 to real value on page load.

**Phase to address:** Data storage foundation phase. Establish a storage hook pattern once, enforce it consistently.

---

### Pitfall 3: Using localStorage Instead of IndexedDB for Dose History

**What goes wrong:**
`localStorage` is limited to ~5MB and is synchronous (blocking the main thread). A year of daily dose logs, craving entries, and mood tags will approach or exceed 5MB, causing silent write failures and data loss. Synchronous reads also block rendering, making the app feel sluggish during load.

**Why it happens:**
`localStorage` is simpler to use than IndexedDB. For small amounts of data it works fine, so developers start with it and migrate later — except the migration is painful because there's no query capability and no schema to migrate from.

**How to avoid:**
- Use IndexedDB (via Dexie.js) from the first day of data storage. Dexie provides TypeScript types, versioned schema migrations, and async queries.
- Reserve `localStorage` only for non-critical UI preferences (e.g., selected unit display, dark mode preference).
- Define a schema version from day 1 so future migrations have a clean upgrade path.

**Warning signs:**
- Any health data (doses, cravings, moods, targets) stored as `localStorage.setItem(...)`.
- No versioning strategy in the storage layer.

**Phase to address:** Data storage foundation phase.

---

### Pitfall 4: No Schema Migration Strategy — Strands Users on Old Data Shapes

**What goes wrong:**
The data schema is defined in Phase 1. Later phases add fields (e.g., adding mood tags, craving intensity, capsule weight config). Without a versioned migration system, existing users' IndexedDB databases don't match the new schema. The app either crashes reading old data or silently drops fields. Users on the old schema can't upgrade without losing data.

**Why it happens:**
Developers treat IndexedDB like a document store and assume the app can just "handle missing fields." This works until a field that was optional becomes load-bearing (e.g., the taper target calculation relies on a field that older records don't have).

**How to avoid:**
- Use Dexie's `version().upgrade()` mechanism from the start. Every schema change requires incrementing the version and writing an upgrade function.
- Never add nullable fields and assume old records will work — always write a migration that backfills defaults.
- Test migrations by seeding a v1 database and running the v2 upgrade in a test.

**Warning signs:**
- `db.version(1).stores(...)` with no subsequent version increments despite schema changes.
- Fields added to TypeScript types without a corresponding Dexie migration.

**Phase to address:** Data storage foundation phase (establish the pattern); each subsequent phase that adds schema fields must include a migration step.

---

### Pitfall 5: Shame-Inducing Framing When Users Exceed Their Target

**What goes wrong:**
The app shows red indicators, loss counters, broken streaks, or "you missed your goal" messages when a user takes more than their target dose. This triggers shame spirals. For opioid-receptor-binding substances like kratom, shame is a clinically documented relapse accelerant — the user feels bad, uses more to cope, then abandons the app because it makes them feel worse. The app stops being used precisely when it would be most valuable.

**Why it happens:**
Developers copy familiar patterns (fitness apps, habit trackers) that use streaks and goal achievement/failure framing. Those patterns are counterproductive for substance reduction where "failure" is part of the clinical process.

**How to avoid:**
- Never show a streak counter. Replace with cumulative milestones ("You've logged 47 times") that can't be broken.
- Frame over-target days as data, not failure: "You took 8g today vs. your 6g target. Yesterday was 5g." No red color, no failure language.
- Use neutral colors (not red) for over-target values; use a positive color only for at/under-target, not a punishing color for over.
- Insights should always lead with what went right: "3 of the last 7 days you stayed under target."
- Never auto-calculate "days since last success" — this frames any lapse as resetting progress.

**Warning signs:**
- Any component rendering a "streak" counter.
- Red text or red visual treatment for over-target dose values.
- Phrasing like "missed goal," "failed," "reset," or "broke your streak."
- A "days clean" counter.

**Phase to address:** Today screen and progress visualization phases. Establish a design system constraint that bans shame framing before building any progress UI.

---

### Pitfall 6: Goal-Setting Before Baseline Data Exists

**What goes wrong:**
Presenting a taper target or goal-setting UI before the user has a week of baseline data leads to users setting unrealistic targets. Unrealistic targets are missed immediately, triggering the shame spiral (see Pitfall 5), leading to abandonment. Clinical harm reduction frameworks are explicit: you cannot set a meaningful taper plan without knowing actual baseline consumption.

**Why it happens:**
Goal-setting feels like progress — it's satisfying to configure. Developers add it to onboarding because it signals "the app is doing something." Users also ask for goals early because they don't understand why they need to track first.

**How to avoid:**
- Gate taper plan and target features behind 7 days of logged data. Show a progress indicator: "Log 4 more days to unlock your personalized taper plan."
- In baseline week, show only a simple log UI with no targets, no comparisons, no goals.
- The app should auto-calculate the suggested taper target from actual baseline average, not from user input.

**Warning signs:**
- Taper target or goal input in the onboarding flow before any dose logging.
- A "set your goal" prompt on first launch.

**Phase to address:** Onboarding phase. The baseline-first gate must be baked into the data flow before any taper/goal features are built.

---

### Pitfall 7: SVG Chart Rendering Freezes on Large Entry Counts

**What goes wrong:**
Recharts (the most common React chart library) renders every data point as an individual SVG element. At 3-6 doses per day over 6 months, a user accumulates 550-1,100 data points. Rendering a line chart with 1,000+ SVG nodes causes visible lag on low-end mobile devices and can lock up the main thread for several seconds on render. For a "quick-log" app where the user opens it multiple times daily, slow chart loads are a major retention problem.

**Why it happens:**
Charts look fine in development with 7-30 days of test data. Performance degrades invisibly until a real user builds up months of history.

**How to avoid:**
- Aggregate data before passing to charts: never plot individual log entries — plot daily totals, weekly averages. This caps the data points at ~30 for a monthly view and ~52 for a yearly view regardless of how many entries exist.
- Use canvas-based rendering (ECharts via `echarts-for-react`, or Chart.js) if more than 100 visual data points are needed.
- Lazy-load chart components with `next/dynamic` and `{ ssr: false }` so chart JS doesn't block the initial page load.
- Default chart view to "last 4 weeks" (28 points) rather than "all time."

**Warning signs:**
- Charting individual log entries rather than aggregated daily/weekly values.
- Chart components not lazily imported.
- No upper bound on data points passed to a chart component.

**Phase to address:** Progress/visualization phase.

---

### Pitfall 8: Sensitive Health Data Leaked via Browser DevTools, Error Logs, or Unintentional Sharing

**What goes wrong:**
Kratom use carries stigma and legal ambiguity in some jurisdictions. If the app logs dose values, usernames, or craving notes to the browser console, error tracking services (Sentry, LogRocket), or Next.js server logs, that data could be exposed in a support context. Even "local-only" apps can leak if third-party scripts (analytics, fonts, CDN) are loaded, because those requests appear in network logs.

**Why it happens:**
Developers add `console.log` during development and forget to strip them. Error tracking SDKs capture application state including Redux/Zustand store snapshots that contain health data. Font and icon CDN requests create third-party network traffic from a "health app" URL.

**How to avoid:**
- Zero console.log calls in production builds (enforce with ESLint `no-console` rule).
- No third-party analytics, error tracking, or monitoring services — the privacy contract is absolute.
- Self-host all fonts and icons (Next.js font optimization handles Google Fonts; use local icon sets).
- The app should have no outbound network requests after the initial page load, ever. Verify with a network tab audit.
- Add a `Content-Security-Policy` header that blocks all external connections as a defense-in-depth measure.

**Warning signs:**
- Any third-party script tags in `_document.tsx` or `layout.tsx`.
- Sentry, LogRocket, Mixpanel, or GA imports anywhere in the codebase.
- `console.log(doseEntry)` or similar in storage/state code.

**Phase to address:** Foundation phase — establish the no-external-requests constraint before any features are built. Verify in every subsequent phase.

---

### Pitfall 9: PWA Service Worker Update Stales Users on Old App Versions

**What goes wrong:**
When a new version is deployed, the existing service worker keeps running in all open tabs. New service workers wait until all tabs are closed before activating. A user who keeps the app open in a browser tab may run an old version for days or weeks, seeing stale UI or missing bug fixes. Worse, if the schema changed between versions and the old service worker cached old JS that writes to IndexedDB in the old format, then a new tab opens and upgrades the schema, the old tab's writes will fail silently or corrupt data.

**Why it happens:**
Service worker lifecycle is non-obvious. Developers deploy a fix, test in a new incognito window, and see the new version — unaware that existing sessions are still running the old code.

**How to avoid:**
- Implement `skipWaiting()` in the service worker's `install` event so new versions activate immediately.
- Show an in-app "Update available — tap to reload" banner when a new service worker is waiting, using the `waiting` event from the `ServiceWorkerRegistration`.
- Keep schema migrations backwards-compatible for at least one version to handle the overlap window.

**Warning signs:**
- No `skipWaiting()` call in service worker configuration.
- No update notification UI.
- Schema migrations that are not backwards-compatible.

**Phase to address:** PWA / offline phase.

---

### Pitfall 10: No Data Export — Users Are Trapped With No Escape Hatch

**What goes wrong:**
A local-only app with no export means users cannot back up their data, recover from a device upgrade, or move to a different tool. If the browser storage is cleared (user clears browsing data, device reset, ITP eviction), months of logs are permanently gone. Users who realize this tend to stop logging because the investment feels too risky.

**Why it happens:**
Export is treated as a "nice to have" that gets deferred. But for local-only apps, export IS the backup mechanism — there is no server-side safety net.

**How to avoid:**
- Implement JSON export (all dose logs, craving logs, settings) in an early phase, not a later one.
- Show an "Export your data" option in a visible settings screen, not buried.
- Consider a "Last exported: X days ago" nudge if the user hasn't exported in 30+ days.
- Export format should be human-readable JSON, not a binary blob, so users can actually use their data.

**Warning signs:**
- No export function exists after the first phase of data storage.
- Export deprioritized to "Phase 3" or later.

**Phase to address:** Core logging phase — export should be available as soon as meaningful data can accumulate.

---

### Pitfall 11: iOS "Add to Home Screen" Friction Kills PWA Adoption

**What goes wrong:**
On iOS, there is no automatic PWA install prompt — users must manually navigate to Safari's Share menu and select "Add to Home Screen" (4+ taps). Most users never discover this. Without Home Screen installation, users access the app through Safari, which applies the 7-day data eviction (Pitfall 1) and means the app opens in the browser chrome rather than full-screen, reducing the "app-like" feel that builds the daily-logging habit.

**Why it happens:**
Android has a native install prompt (`beforeinstallprompt` event). Developers build and test on Android or Chrome and assume the install experience is equivalent on iOS. It is not.

**How to avoid:**
- Show a contextual "Install this app" banner specifically for iOS Safari users that provides step-by-step instructions with screenshots.
- Display the banner at a high-value moment (e.g., after the first successful dose log), not immediately on first visit.
- Detect iOS Safari via user agent and show iOS-specific instructions (not the generic Android install prompt).
- Frame the install as a data protection benefit: "Install to Home Screen to keep your data safe even if you don't open the app for a while."

**Warning signs:**
- No iOS-specific install prompt in the codebase.
- Install prompt shown immediately on first visit before the user has logged anything.
- Generic "install this PWA" messaging that doesn't mention the data protection benefit.

**Phase to address:** PWA / offline phase.

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Use localStorage for dose data | Simpler API, no library needed | 5MB cap, synchronous blocking, no query support; migration to IndexedDB is painful | Never — IndexedDB from day 1 |
| Skip schema versioning (Dexie) | Faster initial development | Any schema change breaks existing users or requires complex runtime coercion | Never — version from day 1 |
| Skip `navigator.storage.persist()` | One less permission prompt | Safari evicts all data after 7 inactive days | Never for iOS users |
| Render individual log entries in charts | Simpler data pipeline | Performance degradation at 3-6 months of real data | Acceptable in earliest prototype only |
| Defer export feature to later phase | Faster MVP | Users can't back up data; distrust builds | Only acceptable if phase is explicitly planned and close |
| Import Recharts eagerly (no lazy load) | Simpler imports | Increases initial JS bundle; slows first paint on mobile | Never — always dynamic import for charts |

---

## Integration Gotchas

This project has no external service integrations by design (local-only). The relevant "integration" gotchas are between internal layers:

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Zustand + IndexedDB persistence | Using `zustand/middleware/persist` with `localStorage` storage — breaks on large data and SSR | Use a custom Dexie-backed storage adapter for Zustand, or manage IndexedDB reads/writes directly in hooks |
| Next.js + Service Worker | Using `next-pwa` with default Webpack config when project uses Turbopack | Explicitly configure service worker tooling (Serwist requires webpack mode; verify compatibility with Next.js 16) |
| Dexie.js + React hooks | Calling Dexie queries outside `useEffect` | Use `useLiveQuery` from `dexie-react-hooks` for reactive queries; all other queries in `useEffect` |
| Chart library + SSR | Importing chart components in server components | Always `next/dynamic` with `ssr: false` for any charting library |

---

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Charting raw log entries (SVG) | UI freezes when opening progress screen; janky scroll | Aggregate to daily totals before charting; lazy-load chart component | ~200+ log entries (roughly 1-2 months of active use) |
| Loading full log history for Today screen | Slow initial render; unnecessary IndexedDB reads | Query only today's records by date index; never fetch all-time history for the dashboard | Imperceptible early; noticeable at 6+ months of data |
| Synchronous storage reads in render | Layout blocking, hydration mismatch | All storage reads in `useEffect` or `useLiveQuery`; display loading skeleton | From day 1 — SSR makes this fail immediately |
| Re-rendering chart on every keystroke in settings | Chart flickers when user adjusts capsule weight | Debounce settings changes; separate settings state from visualization state | Noticeable immediately in capsule config UI |

---

## Security and Privacy Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Third-party scripts (analytics, fonts CDN, error tracking) | Health data and usage patterns visible to third parties via network requests | Zero third-party requests; self-host all assets; enforce with CSP header |
| `console.log` of dose/craving data in production | Visible in browser DevTools in a support or device-sharing context | ESLint `no-console` rule; strip all logs in production build |
| Storing raw log data in URL query params or route state | Data appears in browser history, shareable links, server access logs | All data lives only in IndexedDB; nothing health-related in URLs |
| No CSP header | Allows injected scripts to exfiltrate IndexedDB data if XSS occurs | Set strict `Content-Security-Policy` with `default-src 'self'` |
| Error boundary catching and logging sensitive state | Dose values or craving notes captured in error payload | Error boundaries should log component name and error type only, never application state |

---

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Streak counters for "days under target" | When user has one bad day after 30 good days, streak resets; shame triggers further use | Replace with cumulative milestones: "You've logged 34 days" (can't be broken) |
| Red color for over-target doses | Red = danger/failure; amplifies shame at worst moment | Neutral color for over-target; positive color for at/under; never punishing colors |
| Asking "What's your goal?" in onboarding | Users set aspirational goals with no data basis; they fail immediately and abandon | Gate goal-setting behind 7 days of baseline data; auto-suggest target from actual average |
| Push notification permission prompt on first launch | Users deny before seeing app value; can't be re-prompted | Never prompt for notifications on first launch; prompt after first successful log |
| "How much do you take?" asking for exact dose upfront | Forces users to confront their use before trusting the app | Let first-log experience be low-stakes; any amount is fine; framing is "let's just see" |
| Mandatory mood/context fields on dose log | Adds friction; users skip logging when in withdrawal or craving | Everything except the dose amount itself must be optional and one-tap |
| Showing "time since last dose" as the primary metric | Frames the goal as abstinence/delay, creates failure feeling for regular users | Show it as one of several data points, not the hero metric; hero is today's total vs. target |
| No undo on dose log | Accidental entries (wrong amount, duplicate) permanently corrupt data | Allow undo/delete on any log entry; this is also a trust signal |

---

## "Looks Done But Isn't" Checklist

- [ ] **Dose logging:** Fast-path confirmed in under 10 seconds on a real mobile device — verify with actual timing test, not desktop simulation.
- [ ] **Data persistence:** `navigator.storage.persist()` called and user prompted; verify `navigator.storage.persisted()` returns `true` after user interaction on iOS Safari.
- [ ] **Safari eviction:** Test by setting system date forward 8 days and reopening in Safari — data should still be present if persistence was granted.
- [ ] **PWA install:** App installs to Home Screen on both iOS and Android; app opens full-screen (no browser chrome) when launched from Home Screen.
- [ ] **Service worker update:** Deploy a dummy change; verify old sessions see an "update available" banner rather than silently running stale code.
- [ ] **Schema migration:** Seed a v1 database, upgrade the app to v2 schema — all existing records should be readable without errors.
- [ ] **Chart performance:** Seed 6 months of 4x-daily data (~720 entries) and open the progress screen — no visible lag or freeze.
- [ ] **Shame audit:** Review every screen for red colors on over-target values, streak counters, "failure" language — zero instances allowed.
- [ ] **No external requests:** Open network tab, use app for 5 minutes — zero outbound requests to any domain other than the app's own origin.
- [ ] **Export:** Export JSON, clear IndexedDB manually via DevTools, import JSON — full data recovery confirmed.
- [ ] **Baseline gate:** Attempt to access taper plan before 7 days of data — gate should block access and explain why.
- [ ] **Hydration:** Run `next build && next start` and open the app — zero hydration warnings in console.

---

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| localStorage used for dose data | HIGH | Migrate all data to IndexedDB; write one-time migration script that reads localStorage and writes to Dexie; run on next app open; clear localStorage after confirmed migration |
| No schema versioning | HIGH | Audit all existing data shapes; write Dexie version upgrade for each historical schema; test with real-world data samples before deploying |
| Safari eviction already happened (user lost data) | VERY HIGH — data is unrecoverable | Add persistence call and Home Screen prompt; add export reminder; user must re-establish baseline |
| Shame framing shipped | MEDIUM | UI/copy changes only — no data migration needed; requires design review of all progress screens |
| SVG chart performance at scale | MEDIUM | Switch to daily aggregation before chart; optionally swap library to canvas-based; aggregation layer is the bigger fix |
| Third-party scripts discovered | LOW | Remove import; verify with network audit; add CSP header |

---

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Safari 7-day eviction | Data storage foundation | `navigator.storage.persisted()` returns `true` on iOS after user gesture; Home Screen install prompt present |
| SSR/hydration mismatch | Data storage foundation | `next build` produces zero hydration warnings; storage reads inside `useEffect` only |
| localStorage for health data | Data storage foundation | `grep -r "localStorage.setItem" src/` returns zero health data writes |
| No schema migration | Data storage foundation | Dexie `version(1)` established; migration upgrade function pattern documented |
| Goal-setting before baseline | Onboarding | Taper/goal UI is unreachable until 7 logged days; verified with fresh-install test |
| Shame framing | Today screen / progress UI | Design system color constraint documented; shame audit checklist passed |
| SVG chart performance | Progress/visualization | 6-month data seed test passes; daily aggregation in data layer |
| No data export | Core logging phase | JSON export produces valid, human-readable output; import restores full state |
| Service worker stale sessions | PWA / offline phase | Update banner appears when new SW is waiting; `skipWaiting()` confirmed |
| iOS install friction | PWA / offline phase | iOS-specific install prompt shown after first log; includes data protection framing |
| Sensitive data leaks | Foundation (all phases) | Network audit: zero external requests; ESLint `no-console` passing; CSP header present |

---

## Sources

- [MDN: Storage quotas and eviction criteria](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)
- [WebKit: Updates to Storage Policy (Safari ITP)](https://webkit.org/blog/14403/updates-to-storage-policy/)
- [Hacker News: Private client-side-only PWAs are hard, but now Apple made them impossible](https://news.ycombinator.com/item?id=22686602)
- [Apple Developer Forums: Safari iOS PWA Data Persistence Beyond 7 Days](https://developer.apple.com/forums/thread/710157)
- [GitHub gist: The pain and anguish of using IndexedDB](https://gist.github.com/pesterhazy/4de96193af89a6dd5ce682ce2adff49a)
- [Next.js: Hydration error documentation](https://nextjs.org/docs/messages/react-hydration-error)
- [LogRocket: Resolving hydration mismatch errors in Next.js](https://blog.logrocket.com/resolving-hydration-mismatch-errors-next-js/)
- [LogRocket: Best React chart libraries 2025](https://blog.logrocket.com/best-react-chart-libraries-2025/)
- [Dexie.js: Versioning documentation](https://dexie.org/docs/Dexie/Dexie.version())
- [PMC: On the privacy of mental health apps](https://pmc.ncbi.nlm.nih.gov/articles/PMC9643945/)
- [National Harm Reduction Coalition: Principles of Harm Reduction](https://harmreduction.org/about-us/principles-of-harm-reduction/)
- [JMIR: When and Why Adults Abandon Lifestyle Mobile Apps (2024)](https://www.jmir.org/2024/1/e56897)
- [Ink and Switch: Local-first software](https://www.inkandswitch.com/essay/local-first/)
- [MagicBell: PWA iOS limitations and Safari support](https://www.magicbell.com/blog/pwa-ios-limitations-safari-support-complete-guide)
- [PubMed: Craving-Manager app and relapse predictors (ACT framework)](https://www.frontiersin.org/journals/psychiatry/articles/10.3389/fpsyt.2023.1143167/full)
- [RxDB: Slow IndexedDB analysis](https://rxdb.info/slow-indexeddb.html)

---
*Pitfalls research for: local-first kratom reduction tracker (Next.js 16 + React 19 + Tailwind 4)*
*Researched: 2026-03-09*
