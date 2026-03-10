# Architecture Research

**Domain:** Local-first health tracking PWA (Next.js App Router)
**Researched:** 2026-03-09
**Confidence:** HIGH (official Next.js docs, Dexie.js documentation, verified patterns)

## Standard Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                      Next.js App Router                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │  /today      │  │  /progress   │  │  /onboarding         │   │
│  │  (page.tsx)  │  │  (page.tsx)  │  │  (page.tsx)          │   │
│  └──────┬───────┘  └──────┬───────┘  └──────────┬───────────┘   │
│         │                  │                      │              │
│  [Server Component shells — no data, just layout skeleton]      │
├─────────────────────────────────────────────────────────────────┤
│                   Client Component Layer ("use client")          │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────────┐    │
│  │ TodayView   │  │ ProgressView │  │  DoseLogger          │    │
│  │ (island)    │  │ (island)     │  │  (island)            │    │
│  └──────┬──────┘  └──────┬───────┘  └──────────┬───────────┘    │
│         │                │                      │               │
├─────────┴────────────────┴──────────────────────┴───────────────┤
│                   Data Access Layer                              │
│  ┌───────────────────────────────────────────────────────────┐   │
│  │  lib/db.ts — Dexie singleton (IndexedDB)                  │   │
│  │  lib/store.ts — Zustand stores (session UI state)         │   │
│  │  lib/engine.ts — Pure computation (taper math, insights)  │   │
│  └───────────────────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────────────────┤
│                   Browser Storage                                │
│  ┌─────────────────────────┐  ┌─────────────────────────────┐    │
│  │  IndexedDB (Dexie)      │  │  localStorage (Zustand)     │    │
│  │  doses, cravings,       │  │  unit pref, capsule weight, │    │
│  │  milestones, settings   │  │  onboarding state           │    │
│  └─────────────────────────┘  └─────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| Route pages (`app/*/page.tsx`) | Shell layout, metadata, SEO; no data | Server Component, imports client islands |
| `TodayView` | Today's dose total vs target, time since last dose, quick-log button | Client Component, `useLiveQuery` on today's doses |
| `DoseLogger` | Fast numpad entry, g/capsule toggle, mood tag, submit | Client Component, local `useState` + `db.doses.add()` on submit |
| `CravingLogger` | One-tap craving log with optional intensity | Client Component, minimal local state + `db.cravings.add()` |
| `ProgressView` | Weekly charts, dose delay trends, craving resistance rate | Client Component, `useLiveQuery` aggregations |
| `InsightsCarousel` | Gentle nudge cards: milestones, patterns, encouragement | Client Component, reads `lib/engine.ts` output |
| `TaperPlanCard` | Show current weekly target, progress toward it | Client Component, reads plan + dose history |
| `OnboardingFlow` | Baseline capture → plan setup → goal selection | Client Component with wizard state |
| `lib/db.ts` | Dexie singleton: schema, versioning, migrations | Module-level singleton, exported for import anywhere |
| `lib/store.ts` | Zustand stores for ephemeral UI state (unit preference, onboarding step) | Persist middleware to localStorage |
| `lib/engine.ts` | Pure functions: baseline calc, 10% taper suggestion, milestone detection | No side effects, testable in isolation |

## Recommended Project Structure

```
src/
├── app/
│   ├── layout.tsx              # Root layout: fonts, PWA theme-color meta
│   ├── manifest.ts             # Web app manifest (installable PWA)
│   ├── globals.css             # Tailwind base + CSS variables
│   ├── page.tsx                # Redirect to /today or /onboarding
│   ├── today/
│   │   └── page.tsx            # Server shell → renders <TodayView />
│   ├── log/
│   │   └── page.tsx            # Server shell → renders <DoseLogger />
│   ├── progress/
│   │   └── page.tsx            # Server shell → renders <ProgressView />
│   └── onboarding/
│       └── page.tsx            # Server shell → renders <OnboardingFlow />
├── components/
│   ├── today/
│   │   ├── TodayView.tsx       # "use client" — today summary island
│   │   ├── DoseLogger.tsx      # "use client" — fast entry form
│   │   └── CravingLogger.tsx   # "use client" — craving tap
│   ├── progress/
│   │   ├── ProgressView.tsx    # "use client" — charts wrapper
│   │   ├── WeeklyChart.tsx     # "use client" — bar chart component
│   │   └── InsightsCarousel.tsx # "use client" — nudge cards
│   ├── onboarding/
│   │   └── OnboardingFlow.tsx  # "use client" — multi-step wizard
│   └── ui/
│       ├── Numpad.tsx          # Reusable numpad (no db dependency)
│       ├── UnitToggle.tsx      # g / capsules switch
│       └── MoodTagRow.tsx      # One-tap rough/okay/good
├── lib/
│   ├── db.ts                   # Dexie singleton + schema + migrations
│   ├── store.ts                # Zustand stores (UI prefs, onboarding)
│   └── engine.ts               # Pure: taper math, milestone detection, insights
├── hooks/
│   ├── useTodaySummary.ts      # useLiveQuery wrapper: today's totals
│   ├── useWeeklyData.ts        # useLiveQuery wrapper: week aggregation
│   └── useHasMounted.ts        # Guard for localStorage hydration
└── public/
    ├── sw.js                   # Service worker (cache shell, offline)
    ├── icon-192x192.png
    └── icon-512x512.png
```

### Structure Rationale

- **`app/*/page.tsx` as thin server shells:** App Router pages stay as Server Components for fast HTML delivery; all interactivity is pushed into imported client islands. This pattern keeps the client bundle minimal.
- **`components/` grouped by screen:** Each screen's components co-locate. Avoids over-sharing across screens, which creates hidden coupling.
- **`lib/db.ts` as singleton module:** Dexie requires a single instance per app. Declaring it once as a module export prevents multiple connections and version conflicts.
- **`lib/engine.ts` as pure functions:** Taper math and milestone logic have no side effects. Pure functions are trivial to test and reuse across components without coupling.
- **`hooks/` as useLiveQuery wrappers:** Isolates Dexie query logic from rendering. Components call `useTodaySummary()` rather than writing raw Dexie queries inline.

## Architectural Patterns

### Pattern 1: Server Shell + Client Island

**What:** Route pages (`app/today/page.tsx`) are Server Components that render a skeleton layout and import one `"use client"` island component that handles all data and interactivity.

**When to use:** Every page in this app — there is no server data fetching, so the Server Component contribution is layout, metadata, and fast initial HTML only.

**Trade-offs:** Slightly more files per route; greatly reduces accidental server-side execution of browser APIs.

**Example:**
```typescript
// app/today/page.tsx — Server Component
import { TodayView } from '@/components/today/TodayView'

export const metadata = { title: 'Today | Taper' }

export default function TodayPage() {
  return <TodayView />
}

// components/today/TodayView.tsx — Client Island
'use client'

import { useTodaySummary } from '@/hooks/useTodaySummary'

export function TodayView() {
  const summary = useTodaySummary()
  // render doses vs target, time since last dose, etc.
}
```

### Pattern 2: Dexie Singleton + useLiveQuery

**What:** One `lib/db.ts` module exports a typed Dexie instance. Components never import Dexie directly — they use custom hooks that wrap `useLiveQuery`. The hook provides reactive, auto-updating queries: when IndexedDB data changes, components re-render automatically.

**When to use:** All persistent data reads (dose history, craving log, milestones, settings).

**Trade-offs:** `useLiveQuery` runs client-side only — compatible with App Router when the component is marked `"use client"`. Requires `dexie-react-hooks` package alongside `dexie`.

**Example:**
```typescript
// lib/db.ts
import Dexie, { type Table } from 'dexie'

export interface DoseEntry {
  id?: number
  timestamp: number   // Unix ms
  grams: number
  mood?: 'rough' | 'okay' | 'good'
}

export interface CravingEntry {
  id?: number
  timestamp: number
  resisted: boolean
}

export interface Settings {
  id?: number
  capsuleWeightGrams: number
  defaultUnit: 'grams' | 'capsules'
  taperStartDate?: number
  baselineWeeklyGrams?: number
}

class TaperDB extends Dexie {
  doses!: Table<DoseEntry>
  cravings!: Table<CravingEntry>
  settings!: Table<Settings>

  constructor() {
    super('taperdb')
    this.version(1).stores({
      doses: '++id, timestamp',
      cravings: '++id, timestamp',
      settings: '++id',
    })
  }
}

export const db = new TaperDB()

// hooks/useTodaySummary.ts
'use client'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/lib/db'

export function useTodaySummary() {
  const startOfDay = new Date().setHours(0, 0, 0, 0)
  return useLiveQuery(
    () => db.doses.where('timestamp').aboveOrEqual(startOfDay).toArray(),
    []
  )
}
```

### Pattern 3: Zustand for Ephemeral UI State + localStorage

**What:** Zustand with the `persist` middleware stores small preference values (unit toggle, capsule weight, onboarding completion flag) in localStorage. These are not time-series data — they're settings that belong in a key-value store, not IndexedDB.

**When to use:** Unit preference (g vs capsules), capsule weight config, whether onboarding has been completed, UI preferences. Not for dose or craving records — those go in Dexie.

**Trade-offs:** Zustand + localStorage causes Next.js hydration mismatch if store values are rendered during SSR. Mitigation: use `useHasMounted` guard or `useSyncExternalStore` pattern before reading store in initial render.

**Example:**
```typescript
// lib/store.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface SettingsStore {
  unit: 'grams' | 'capsules'
  capsuleWeightGrams: number
  onboardingComplete: boolean
  setUnit: (unit: 'grams' | 'capsules') => void
  setCapsuleWeight: (g: number) => void
  completeOnboarding: () => void
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      unit: 'grams',
      capsuleWeightGrams: 0.6,
      onboardingComplete: false,
      setUnit: (unit) => set({ unit }),
      setCapsuleWeight: (g) => set({ capsuleWeightGrams: g }),
      completeOnboarding: () => set({ onboardingComplete: true }),
    }),
    { name: 'taper-settings' }
  )
)

// hooks/useHasMounted.ts — hydration guard
'use client'
import { useEffect, useState } from 'react'

export function useHasMounted() {
  const [hasMounted, setHasMounted] = useState(false)
  useEffect(() => setHasMounted(true), [])
  return hasMounted
}
```

### Pattern 4: Pure Engine Layer

**What:** All business logic (taper schedule calculation, milestone detection, insight generation) lives in `lib/engine.ts` as pure TypeScript functions. No imports from `db`, `store`, or React — just data in, data out.

**When to use:** Taper math (10% weekly reduction from baseline), milestone detection ("first week under 20g"), insight generation (time pattern detection, delay trend).

**Trade-offs:** Requires calling components to pass data explicitly, but this separation makes the logic independently testable and prevents business rules from scattering across components.

**Example:**
```typescript
// lib/engine.ts
export function suggestWeeklyTarget(baselineGrams: number, weekNumber: number): number {
  return baselineGrams * Math.pow(0.9, weekNumber)
}

export function detectMilestones(history: DoseEntry[]): Milestone[] {
  // purely functional: no db calls, no react, no side effects
}
```

### Pattern 5: PWA via Built-in Next.js Manifest

**What:** Next.js App Router has native support for `app/manifest.ts` which generates the web app manifest. Combined with a minimal `public/sw.js` service worker for offline shell caching, this makes the app installable without any third-party PWA packages.

**When to use:** All local-only apps benefit from installability. This app especially — installed PWA hides the browser chrome and feels more like a private logbook.

**Trade-offs:** Next.js built-in manifest support does not include Workbox or automatic precaching — the `public/sw.js` must be written manually for offline support. This is low complexity for a shell-caching use case (cache app shell, fall back to cached version offline). For complex offline sync, Serwist (Workbox-based) can be added later.

## Data Flow

### Dose Logging Flow

```
User taps amount on Numpad
    ↓
DoseLogger (local useState: amount, unit, mood)
    ↓ user confirms
db.doses.add({ timestamp: Date.now(), grams, mood })
    ↓ IndexedDB write
useLiveQuery in TodayView fires automatically
    ↓
TodayView re-renders with updated totals
```

### Progress View Flow

```
User navigates to /progress
    ↓
ProgressView mounts, useLiveQuery fires
    ↓
db.doses.where('timestamp').between(weekStart, weekEnd) → array
    ↓
lib/engine.ts pure functions: aggregate per day, compute delay trends
    ↓
WeeklyChart renders computed data
InsightsCarousel renders milestone/nudge cards
```

### Settings/Unit Preference Flow

```
User toggles g ↔ capsules in UnitToggle
    ↓
useSettingsStore.setUnit() — Zustand action
    ↓
localStorage updated (persist middleware)
    ↓
All components reading useSettingsStore({ unit }) re-render
DoseLogger converts display values using capsuleWeightGrams
```

### Onboarding Flow

```
First app open: useSettingsStore({ onboardingComplete }) === false
    ↓
Router redirects to /onboarding
    ↓
OnboardingFlow: step 1 (baseline logging week prompt)
             → step 2 (capsule weight config if using capsules)
             → step 3 (review baseline, set taper plan)
    ↓
completeOnboarding() sets flag in Zustand/localStorage
Baseline weekly average written to db.settings
    ↓
Router redirects to /today
```

### Key Data Flows Summary

1. **Write path:** User action → Client Component `useState` → `db.[table].add()` → IndexedDB
2. **Read path:** Component mounts → `useLiveQuery()` → Dexie query → reactive array → render
3. **Compute path:** Raw dose array → `lib/engine.ts` pure function → derived value → render
4. **Settings path:** User preference → Zustand action → localStorage → all subscribers re-render

## Scaling Considerations

This is a single-user local app with no backend — scaling means handling data volume over time, not concurrent users.

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 0-90 days of data | Current architecture is fine; IndexedDB handles thousands of records with millisecond queries |
| 90-365 days | Add compound indexes on `(timestamp, grams)` in Dexie schema if aggregation queries slow; consider date-bucketed reads |
| 1+ year | Consider archiving old entries into a separate `doses_archive` table; summary records per week to avoid full-table scans |

### Scaling Priorities

1. **First bottleneck:** Progress view aggregation queries over large date ranges. Fix: precompute weekly summaries on write, cache in a `weekly_summaries` table.
2. **Second bottleneck:** Storage quota. IndexedDB quota is typically 50-80% of available disk. For a dose tracker, this is not a realistic concern for years of use (~50 bytes/entry × 5 entries/day × 365 days = ~91KB/year).

## Anti-Patterns

### Anti-Pattern 1: Fetching from IndexedDB in Server Components

**What people do:** Import `lib/db.ts` in a route `page.tsx` or `layout.tsx` without `"use client"`.

**Why it's wrong:** Dexie uses the IndexedDB browser API — it throws `ReferenceError: indexedDB is not defined` during server-side rendering. Next.js App Router runs Server Components on the server (or during build for static export).

**Do this instead:** Keep all Dexie imports inside `"use client"` components or hooks. Route pages remain server components that import client islands.

### Anti-Pattern 2: Direct localStorage Access Without Mount Guard

**What people do:** Read `localStorage` directly in a component body or use Zustand persisted state during initial render.

**Why it's wrong:** Next.js renders twice — once server-side (where `localStorage` doesn't exist) and once client-side. The mismatch causes React hydration errors: `Error: Hydration failed because the initial UI does not match what was rendered on the server`.

**Do this instead:** Use the `useHasMounted` hook to defer rendering of any localStorage-dependent UI until after the first client render. Or suppress with `suppressHydrationWarning` only for trivially safe cases (e.g., theme class).

### Anti-Pattern 3: Putting Time-Series Data in Zustand/localStorage

**What people do:** Store every dose entry in a Zustand store (and thus localStorage).

**Why it's wrong:** localStorage has a ~5MB limit. A year of dose data across multiple entries per day will hit this. localStorage is also synchronous and blocks the main thread on large reads/writes. Zustand is not designed for unbounded append-only records.

**Do this instead:** Use Dexie (IndexedDB) for all time-series records. Zustand/localStorage for preferences only: unit, capsule weight, onboarding state, current taper plan settings.

### Anti-Pattern 4: Computing Insights Inside useLiveQuery Callbacks

**What people do:** Write taper math and insight generation directly inside `useLiveQuery(() => { /* complex computation */ })`.

**Why it's wrong:** `useLiveQuery` re-runs the callback every time the underlying table changes. Expensive computations in the callback block the reactive update and mix data access with business logic.

**Do this instead:** Use `useLiveQuery` to fetch raw data only, then pass the result through pure `lib/engine.ts` functions in a separate `useMemo` or derived computation step.

### Anti-Pattern 5: Multiple Dexie Instances

**What people do:** Call `new TaperDB()` inside a component or hook on each render.

**Why it's wrong:** Dexie opens a database connection on instantiation. Multiple connections can cause version conflicts, blocked transactions, and `VersionError` in Chrome.

**Do this instead:** Declare the Dexie instance once in `lib/db.ts` as a module-level singleton. ES module semantics guarantee it's created once per page load.

## Integration Points

### External Services

None. This is intentionally local-only. No API calls, no analytics, no CDN data dependencies.

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Server Components ↔ Client Islands | Props only (no callbacks up) | Server passes no data down; client reads all data from IndexedDB |
| Client Components ↔ Dexie | Via custom hooks (`useLiveQuery` wrappers in `hooks/`) | Components never import `db` directly |
| Client Components ↔ Zustand | `useSettingsStore()` selector | Unit preference, capsule weight flow through here |
| Client Components ↔ Engine | Direct function calls with data from hooks | `engine.suggestWeeklyTarget(baseline, weekNum)` |
| DoseLogger ↔ db | Write only: `db.doses.add()` | Logger does not read; reads happen in TodayView |
| TodayView ↔ ProgressView | No direct communication; both read from same IndexedDB | Decoupled via shared data store, not component props |

## Build Order Implications

The dependency graph dictates this build sequence:

1. **`lib/db.ts`** — everything depends on the schema; define and version it first
2. **`lib/engine.ts`** — pure functions with no dependencies; can be built and tested standalone
3. **`lib/store.ts`** — Zustand stores; depends only on npm packages
4. **`hooks/`** — wrap db and store; depends on steps 1-3
5. **`components/ui/`** — Numpad, UnitToggle, MoodTagRow; no data dependencies, pure UI
6. **`app/manifest.ts` + `public/sw.js`** — PWA config; no component dependencies
7. **`components/today/DoseLogger.tsx`** — first screen to build; uses hooks, ui components, db writes
8. **`components/today/TodayView.tsx`** — reads from DoseLogger's written data; builds second
9. **`components/onboarding/OnboardingFlow.tsx`** — needs store + db settings write
10. **`components/progress/`** — needs populated db + engine functions; build last

## Sources

- [Next.js PWA Official Guide](https://nextjs.org/docs/app/guides/progressive-web-apps) — manifest setup, service worker, install prompt (HIGH confidence, official docs, updated 2026-02-27)
- [Dexie.js React Tutorial](https://dexie.org/docs/Tutorial/React) — singleton pattern, useLiveQuery (HIGH confidence, official docs)
- [Dexie.js + Next.js integration](https://medium.com/dexie-js/dexie-js-next-js-fd15556653e6) — confirmed useLiveQuery works client-side only (MEDIUM confidence)
- [Zustand persist middleware in Next.js](https://dev.to/abdulsamad/how-to-use-zustands-persist-middleware-in-nextjs-4lb5) — hydration mismatch patterns (MEDIUM confidence)
- [Zustand hydration fix with useSyncExternalStore](https://medium.com/@judemiracle/fixing-react-hydration-errors-when-using-zustand-persist-with-usesyncexternalstore-b6d7a40f2623) — recommended 2025 approach (MEDIUM confidence)
- [Next.js Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components) — "use client" boundary rules (HIGH confidence, official docs)
- [Offline-First PWA with Next.js and IndexedDB](https://www.wellally.tech/blog/build-offline-first-pwa-nextjs-indexeddb) — offline architecture patterns (MEDIUM confidence)

---
*Architecture research for: local-first kratom reduction tracker (Next.js App Router PWA)*
*Researched: 2026-03-09*
