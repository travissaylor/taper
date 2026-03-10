# Phase 1: Foundation - Research

**Researched:** 2026-03-09
**Domain:** Local-first data layer — Dexie.js IndexedDB, Zustand persist, PWA manifest, storage persistence
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Dexie.js for all time-series data (doses, cravings, settings) — single typed instance in `src/lib/db.ts`
- Zustand with persist middleware for lightweight preferences only (unit toggle, capsule weight, onboarding state) — stored in localStorage
- No mixing of record data into localStorage (5MB cap, no querying)
- Schema versioning from day one — Dexie migrations for all table changes
- `doses` table: id, amount, unit, gramsEquivalent, timestamp, mood (optional)
- `cravings` table: id, intensity (optional 1-5), timestamp
- `settings` table: key-value for app configuration that doesn't fit Zustand
- All timestamps stored as ISO 8601 strings for timezone safety
- Call `navigator.storage.persist()` on app init — critical for Safari ITP 7-day eviction prevention
- If persist returns false, show a gentle non-blocking notice suggesting Home Screen install
- No hard gate on persistence failure — app still works, just with eviction risk
- Use Next.js native `app/manifest.ts` for PWA manifest — no third-party PWA package
- Hand-written `public/sw.js` for basic offline shell caching — no Serwist/Workbox for MVP
- App name: "Taper", short name: "Taper", theme color aligned with calm/green palette
- Offline capability: cache app shell on first visit; data layer works offline via IndexedDB
- All IndexedDB reads via `useLiveQuery` from `dexie-react-hooks` (client-side only)
- Build a `useHasMounted` hook early for Zustand persisted state reads — prevents hydration mismatch
- Server Components for layout/metadata only; all data-touching components are Client Components
- Settings screen for grams vs capsules preference and capsule weight (grams per capsule)
- Default unit: grams; default capsule weight: 0.5g (adjustable)

### Claude's Discretion
- Exact Dexie table index configuration (optimize for common queries: by date range, by day)
- Service worker caching strategy details (which routes to precache)
- Zustand store structure and naming conventions
- Whether to use `output: 'export'` for static site generation (evaluate trade-offs)

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| DATA-01 | All user data stored locally via IndexedDB (no server, no accounts, no analytics) | Dexie.js 4.3 with EntityTable provides typed IndexedDB; `useLiveQuery` ensures all reads are client-side; no server requests |
| DATA-02 | User can configure preferred unit (grams or capsules) during onboarding | Zustand 5 persist middleware stores unit preference in localStorage with SSR-safe hydration guard |
| DATA-03 | User can set capsule weight for gram conversion | Zustand store holds capsuleWeight (number, grams); persisted to localStorage alongside unit preference |
| DATA-04 | App requests persistent storage to prevent browser eviction (Safari ITP mitigation) | `navigator.storage.persist()` called on app init in a `useEffect`; Safari 17+ supports Storage API fully |
</phase_requirements>

---

## Summary

This phase establishes the complete local-first data layer for Taper. The stack is Dexie.js 4.3 (IndexedDB), Zustand 5 with persist middleware (localStorage preferences), Next.js native `app/manifest.ts` (PWA manifest), and a hand-written `public/sw.js` (offline shell cache). No server, no accounts, no analytics of any kind — all data lives on-device.

The single highest-risk item is Safari ITP: without `navigator.storage.persist()`, Safari silently evicts all IndexedDB data after 7 days of non-use. Installing to Home Screen prevents this, and calling `persist()` on init is the belt-and-suspenders approach. The Storage API is fully supported in Safari 17+, so this is now reliable.

The second critical concern is SSR/hydration safety. Next.js renders on the server where `window` and `indexedDB` do not exist. Zustand's `persist` middleware reads localStorage after hydration; without a `useHasMounted` guard, reading persisted state during the first render causes a hydration mismatch error. All IndexedDB access must happen inside `useLiveQuery` (which is already client-safe in dexie-react-hooks 4.2+) or `useEffect`.

**Primary recommendation:** Install Dexie 4.3, dexie-react-hooks 4.2, and Zustand 5. Define the DB in `src/lib/db.ts` using the `EntityTable` pattern. Build the Zustand store in `src/lib/store.ts` with `useHasMounted` guard. Wire up `manifest.ts`, `sw.js`, and `persist()` call in the root layout.

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| dexie | 4.3.0 | Typed IndexedDB wrapper | Industry standard for client-side IndexedDB; EntityTable gives full TypeScript; live queries built-in |
| dexie-react-hooks | 4.2.0 | `useLiveQuery` React hook | Official companion; client-safe (no SSR errors); reactive re-render on DB changes |
| zustand | 5.0.11 | Lightweight state management | Minimal boilerplate; persist middleware handles localStorage sync; no Provider needed |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| (none needed) | — | PWA manifest | Next.js native `app/manifest.ts` covers this without extra packages |
| (none needed) | — | Service worker | Hand-written `public/sw.js` is sufficient for MVP shell caching |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Dexie.js | idb (Jake Archibald) | idb is thinner but no live queries; Dexie is the right choice when reactivity matters |
| Dexie.js | raw IndexedDB API | Too verbose; cursor-based API is error-prone; Dexie wraps it correctly |
| Zustand persist | Redux Persist | Redux is 10x the boilerplate for the same result; Zustand wins for simple preference state |
| Next.js native manifest | next-pwa / Serwist | next-pwa is unmaintained; Serwist requires webpack (conflicts with Turbopack default in Next 16) |

**Installation:**
```bash
pnpm add dexie dexie-react-hooks zustand
```

---

## Architecture Patterns

### Recommended Project Structure
```
src/
├── lib/
│   ├── db.ts            # Dexie database instance — single export `db`
│   └── store.ts         # Zustand preferences store
├── hooks/
│   └── useHasMounted.ts # SSR safety hook for persisted Zustand reads
├── components/
│   └── AppInit.tsx      # Client component: calls persist(), registers SW
└── app/
    ├── manifest.ts      # PWA manifest (Next.js native)
    ├── layout.tsx       # Root layout — add AppInit, update metadata
    └── settings/
        └── page.tsx     # Settings screen (unit + capsule weight)

public/
└── sw.js                # Hand-written service worker
```

### Pattern 1: Dexie Database Definition with EntityTable

**What:** Define the entire database schema in one typed file. Export a singleton `db` instance.
**When to use:** Always — never instantiate Dexie more than once per app.

```typescript
// src/lib/db.ts
// Source: https://www.typeonce.dev/article/dexie-js-reactive-local-state-in-react

import Dexie, { type EntityTable } from 'dexie';

export interface Dose {
  id: number;
  amount: number;
  unit: 'grams' | 'capsules';
  gramsEquivalent: number;
  timestamp: string; // ISO 8601 — timezone safe
  mood?: 'rough' | 'okay' | 'good';
}

export interface Craving {
  id: number;
  intensity?: 1 | 2 | 3 | 4 | 5;
  timestamp: string; // ISO 8601
}

export interface Setting {
  key: string;
  value: unknown;
}

const db = new Dexie('TaperDB') as Dexie & {
  doses: EntityTable<Dose, 'id'>;
  cravings: EntityTable<Craving, 'id'>;
  settings: EntityTable<Setting, 'key'>;
};

db.version(1).stores({
  // ++ = auto-increment primary key
  // timestamp is indexed for date-range queries
  doses: '++id, timestamp, unit',
  cravings: '++id, timestamp',
  // key-value store; key is the primary key (no autoincrement)
  settings: 'key',
});

export { db };
```

**Index strategy (Claude's discretion):** Index `timestamp` on doses and cravings for the most common query pattern: "all doses between date A and date B". Index `unit` on doses as a secondary filter. The `settings` table uses `key` as primary key for direct get/put by key name. Do NOT over-index — every extra index costs write performance.

### Pattern 2: Dexie Schema Migration

**What:** Increment version number and provide an upgrade function when schema changes.
**When to use:** Any time a table or index changes in a future phase.

```typescript
// In src/lib/db.ts — example for a future migration (not needed in Phase 1)
db.version(2).stores({
  doses: '++id, timestamp, unit, mood', // added mood index
  cravings: '++id, timestamp',
  settings: 'key',
}).upgrade(async (tx) => {
  // Dexie runs this in a transaction; safe to mutate data here
  await tx.table('doses').toCollection().modify((dose) => {
    if (!dose.mood) dose.mood = undefined;
  });
});
```

### Pattern 3: useLiveQuery in Client Components

**What:** Reactive IndexedDB reads that re-render the component when underlying data changes.
**When to use:** Any component that displays IndexedDB data.

```typescript
// Source: https://dexie.org/docs/libs/dexie-react-hooks
'use client'

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';

function TodayDoses() {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const isoStart = todayStart.toISOString();

  const doses = useLiveQuery(
    () => db.doses
      .where('timestamp')
      .aboveOrEqual(isoStart)
      .toArray(),
    [isoStart] // dependency array — re-runs when deps change
  );

  if (!doses) return <div>Loading...</div>; // undefined while query runs

  return <div>{doses.length} doses today</div>;
}
```

### Pattern 4: Zustand Preferences Store with Persist

**What:** Persist lightweight preferences to localStorage with SSR-safe reads.
**When to use:** Unit toggle, capsule weight, onboarding state.

```typescript
// src/lib/store.ts
// Source: https://zustand.docs.pmnd.rs/ + https://github.com/pmndrs/zustand/blob/main/docs/reference/integrations/persisting-store-data.md

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type Unit = 'grams' | 'capsules';

interface PreferencesState {
  unit: Unit;
  capsuleWeight: number; // grams per capsule
  onboardingComplete: boolean;
  setUnit: (unit: Unit) => void;
  setCapsuleWeight: (weight: number) => void;
  setOnboardingComplete: (complete: boolean) => void;
}

export const usePreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      unit: 'grams',
      capsuleWeight: 0.5,
      onboardingComplete: false,
      setUnit: (unit) => set({ unit }),
      setCapsuleWeight: (capsuleWeight) => set({ capsuleWeight }),
      setOnboardingComplete: (onboardingComplete) => set({ onboardingComplete }),
    }),
    {
      name: 'taper-preferences', // localStorage key
      storage: createJSONStorage(() => localStorage),
    }
  )
);
```

### Pattern 5: useHasMounted — SSR Safety for Persisted State

**What:** Prevent hydration mismatch when reading Zustand persisted state in components.
**When to use:** Any component that reads from `usePreferences` or any persisted Zustand store.

```typescript
// src/hooks/useHasMounted.ts
import { useEffect, useState } from 'react';

export function useHasMounted() {
  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => {
    setHasMounted(true);
  }, []);
  return hasMounted;
}

// Usage in any component reading persisted Zustand state:
'use client'
function SettingsDisplay() {
  const hasMounted = useHasMounted();
  const unit = usePreferences((s) => s.unit);

  if (!hasMounted) return null; // or a skeleton — avoid reading persisted state before mount

  return <span>{unit === 'grams' ? 'g' : 'caps'}</span>;
}
```

### Pattern 6: Storage Persistence + Service Worker Registration

**What:** Client component that runs on init — calls `navigator.storage.persist()` and registers `sw.js`.
**When to use:** Mount once in the root layout.

```typescript
// src/components/AppInit.tsx
'use client'

import { useEffect } from 'react';

export function AppInit() {
  useEffect(() => {
    // Storage persistence — critical for Safari ITP prevention
    if (navigator.storage?.persist) {
      navigator.storage.persist().then((granted) => {
        if (!granted) {
          // Non-blocking: show notice elsewhere via state or event
          console.warn('Persistent storage not granted — data may be evicted after 7 days of inactivity');
        }
      });
    }

    // Service worker registration
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js', {
        scope: '/',
        updateViaCache: 'none',
      });
    }
  }, []);

  return null; // renders nothing
}
```

### Pattern 7: PWA Manifest via app/manifest.ts

**What:** Next.js native manifest file — no third-party package needed.
**When to use:** Always. Next.js auto-links it in `<head>`.

```typescript
// app/manifest.ts
// Source: https://nextjs.org/docs/app/api-reference/file-conventions/metadata/manifest

import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Taper',
    short_name: 'Taper',
    description: 'A calm, private kratom taper tracker',
    start_url: '/',
    display: 'standalone',
    background_color: '#f0fdf4', // green-50
    theme_color: '#16a34a',      // green-600
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
```

### Pattern 8: Minimal Hand-Written Service Worker

**What:** Cache-first service worker for offline shell support. No Workbox/Serwist.
**When to use:** MVP offline support — serves app shell from cache; data via IndexedDB is already offline-ready.

```javascript
// public/sw.js
// Source: https://adropincalm.com/blog/nextjs-offline-service-worker/
const CACHE_NAME = 'taper-shell-v1';

// Next.js built output includes hashed filenames — we cache the entry points
const SHELL_URLS = [
  '/',
  '/settings',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_URLS))
  );
  self.skipWaiting(); // activate immediately
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Only cache GET requests; skip cross-origin and Next.js HMR
  if (event.request.method !== 'GET') return;
  if (event.request.url.includes('_next/webpack-hmr')) return;

  event.respondWith(
    caches.match(event.request).then(
      (cached) => cached || fetch(event.request)
    )
  );
});
```

### Anti-Patterns to Avoid
- **Reading IndexedDB in Server Components or during SSR:** Will throw `ReferenceError: indexedDB is not defined`. Always wrap in `'use client'` + `useLiveQuery` or `useEffect`.
- **Storing dose/craving records in localStorage via Zustand:** localStorage is 5MB capped and not queryable. Record data MUST go in Dexie/IndexedDB.
- **Using `output: 'export'` with the app router:** Static export mode breaks `app/manifest.ts` dynamic file generation and Server Actions. For this app, stay with the default Next.js server output — or verify carefully if static export is chosen.
- **Instantiating Dexie multiple times:** The `db.ts` module must export a singleton. Re-instantiating opens duplicate connections and causes version conflicts.
- **Calling `navigator.storage.persist()` from a Server Component:** Will throw. Must be called inside `useEffect` in a Client Component.
- **Missing `if (!doses)` null check after `useLiveQuery`:** The hook returns `undefined` on the first render while the query runs. Components must handle this state.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| IndexedDB access | Custom IDB wrapper | Dexie.js | IndexedDB API is cursor-based and async-complex; Dexie handles transactions, versioning, upgrade paths |
| Reactive DB queries | useEffect polling loop | `useLiveQuery` from dexie-react-hooks | Polling misses updates and wastes CPU; useLiveQuery uses IDB observer pattern |
| Schema migrations | Manual cursor upgrades | `db.version(N).stores().upgrade()` | Dexie manages upgrade transactions safely; manual upgrades risk data corruption |
| PWA manifest | Custom JSON endpoint | `app/manifest.ts` (Next.js native) | Next.js auto-links it; typed via `MetadataRoute.Manifest` |

**Key insight:** IndexedDB's raw API is one of the most painful browser APIs to work with correctly. Dexie is not optional overhead — it prevents entire classes of bugs (transaction timing, cursor management, version conflicts).

---

## Common Pitfalls

### Pitfall 1: Safari ITP Silent Eviction
**What goes wrong:** Safari deletes all IndexedDB data (and localStorage) after 7 days of no user interaction — silently, with no error or warning to the user. A user who set up their taper plan and doesn't open the app for 8 days loses everything.
**Why it happens:** Safari's Intelligent Tracking Prevention applies to all web storage. PWAs installed to Home Screen are partially exempt, but in-browser tabs are not.
**How to avoid:** Call `navigator.storage.persist()` on every app init. Show a soft prompt suggesting Home Screen install if `persist()` returns `false`. The call must be inside `useEffect` (client-side only).
**Warning signs:** Users report data loss after periods of inactivity on iOS.

### Pitfall 2: Zustand Hydration Mismatch
**What goes wrong:** Next.js renders the component on the server with the initial Zustand state (unit: 'grams'), then hydrates client-side where localStorage has 'capsules'. React detects the mismatch and throws a hydration error.
**Why it happens:** Zustand's `persist` middleware reads localStorage only after the component mounts on the client. Server render doesn't have access to localStorage.
**How to avoid:** Use `useHasMounted` and return `null` (or a skeleton) until mounted. Never read persisted Zustand state during the initial render.
**Warning signs:** `Error: Hydration failed because the server rendered HTML didn't match the client.`

### Pitfall 3: dexie-react-hooks SSR Error (older versions)
**What goes wrong:** Versions before `dexie-react-hooks@1.1.3` threw `self is not defined` on the server because the package referenced browser globals.
**Why it happens:** The package assumed browser environment.
**How to avoid:** Use `dexie-react-hooks@4.2.0` (current) — this is fixed. Always mark components using `useLiveQuery` with `'use client'`.
**Warning signs:** Build-time error `self is not defined` or `ReferenceError: window is not defined`.

### Pitfall 4: Serwist/next-pwa Conflicts with Turbopack
**What goes wrong:** Serwist and next-pwa both require webpack configuration. Next.js 16 defaults to Turbopack for dev. Mixing them causes build failures.
**Why it happens:** The plugins hook into webpack plugin APIs not available in Turbopack.
**How to avoid:** Use hand-written `public/sw.js` as decided. No Serwist. No next-pwa.
**Warning signs:** Build errors referencing `webpack`, `next.config.js` plugin incompatibility.

### Pitfall 5: IndexedDB Undefined During Build
**What goes wrong:** Any import that immediately executes Dexie code (outside a function/class) runs during `next build` where IndexedDB doesn't exist.
**Why it happens:** Next.js statically analyzes and pre-renders all pages during build.
**How to avoid:** In `src/lib/db.ts`, the `new Dexie(...)` call is at module level but Dexie itself defers actual DB opening until first access — this is safe. Never add top-level `await db.open()` calls.
**Warning signs:** Build errors `indexedDB is not defined`.

### Pitfall 6: ISO 8601 vs Date Objects in IndexedDB
**What goes wrong:** Storing JavaScript `Date` objects in IndexedDB causes cross-browser serialization differences. Date comparisons with Dexie's `.where().aboveOrEqual()` fail when comparing Date objects vs strings.
**Why it happens:** IndexedDB can store Date objects natively, but TypeScript typing and cross-platform consistency is fragile.
**How to avoid:** Always store timestamps as ISO 8601 strings (`new Date().toISOString()`). Index the timestamp string column — lexicographic string ordering is correct for ISO 8601.
**Warning signs:** Date range queries return wrong results or no results.

---

## Code Examples

### Complete Dexie DB definition for Taper (Phase 1 schema)
```typescript
// src/lib/db.ts
import Dexie, { type EntityTable } from 'dexie';

export interface Dose {
  id: number;
  amount: number;
  unit: 'grams' | 'capsules';
  gramsEquivalent: number;
  timestamp: string;
  mood?: 'rough' | 'okay' | 'good';
}

export interface Craving {
  id: number;
  intensity?: 1 | 2 | 3 | 4 | 5;
  timestamp: string;
}

export interface Setting {
  key: string;
  value: unknown;
}

const db = new Dexie('TaperDB') as Dexie & {
  doses: EntityTable<Dose, 'id'>;
  cravings: EntityTable<Craving, 'id'>;
  settings: EntityTable<Setting, 'key'>;
};

db.version(1).stores({
  doses: '++id, timestamp, unit',
  cravings: '++id, timestamp',
  settings: 'key',
});

export { db };
```

### Querying doses by date range
```typescript
// Source: Dexie docs — https://dexie.org/docs/Table/Table.where()
const startOfDay = new Date();
startOfDay.setHours(0, 0, 0, 0);

const todayDoses = await db.doses
  .where('timestamp')
  .aboveOrEqual(startOfDay.toISOString())
  .toArray();
```

### Adding a dose
```typescript
await db.doses.add({
  amount: 3,
  unit: 'grams',
  gramsEquivalent: 3,
  timestamp: new Date().toISOString(),
  mood: 'okay',
});
```

### Zustand store with persist (complete)
```typescript
// src/lib/store.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type Unit = 'grams' | 'capsules';

interface PreferencesState {
  unit: Unit;
  capsuleWeight: number;
  onboardingComplete: boolean;
  setUnit: (unit: Unit) => void;
  setCapsuleWeight: (weight: number) => void;
  setOnboardingComplete: (v: boolean) => void;
}

export const usePreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      unit: 'grams',
      capsuleWeight: 0.5,
      onboardingComplete: false,
      setUnit: (unit) => set({ unit }),
      setCapsuleWeight: (capsuleWeight) => set({ capsuleWeight }),
      setOnboardingComplete: (onboardingComplete) => set({ onboardingComplete }),
    }),
    {
      name: 'taper-preferences',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| next-pwa package for PWA manifest | Native `app/manifest.ts` in Next.js App Router | Next.js 13+ | Eliminates dependency; next-pwa is unmaintained |
| Dexie with manual TypeScript interface merging | Dexie 4 `EntityTable<T, K>` generic | Dexie 4.0 (2024) | Cleaner type inference; no class extension needed |
| Zustand v4 `devtools` from `zustand/middleware/devtools` | Zustand v5 all middleware from `zustand/middleware` | Zustand 5.0 (2024) | Single import path |
| Workbox for service workers | Serwist (maintained fork) OR hand-written sw.js | 2024 | Workbox is Google-maintained but next-pwa (uses it) is abandoned; Serwist is the maintained fork but requires webpack |
| Safari Storage API unsupported | Safari 17+ fully supports Storage API including `persist()` | Safari 17 (2023) | `navigator.storage.persist()` now reliable on iOS |

**Deprecated/outdated:**
- `next-pwa`: Unmaintained since 2023. Do not use.
- Dexie class-extension pattern (`class AppDB extends Dexie`): Still works but EntityTable pattern is preferred in Dexie 4.
- `@types/dexie`: Not needed — types are bundled with the `dexie` package itself.

---

## Open Questions

1. **`output: 'export'` for static site generation**
   - What we know: Static export breaks `app/manifest.ts` dynamic generation and would require moving manifest to `public/manifest.json`; also breaks Server Actions (not used in Phase 1 but may be in later phases)
   - What's unclear: Whether the app will ever need a backend (it currently doesn't — but export/backup features in v2 might need Server Actions)
   - Recommendation: Do NOT use `output: 'export'` for now. Default Next.js server output is fine and preserves flexibility.

2. **PWA icon assets**
   - What we know: `app/manifest.ts` references `/icon-192.png` and `/icon-512.png` in `public/`
   - What's unclear: Whether placeholder icons or final icons should be created in Phase 1
   - Recommendation: Create minimal placeholder icons (solid green squares) using a favicon generator. Real icons are a design concern, not a foundation concern.

3. **Service worker scope and Next.js middleware**
   - What we know: `public/sw.js` served from root serves `scope: '/'`; Next.js middleware runs before SW fetch events
   - What's unclear: Whether `next.config.ts` headers need to set `Service-Worker-Allowed` header for full scope
   - Recommendation: Register with `scope: '/'` first; add the header in `next.config.ts` only if the browser console shows a scope error.

---

## Validation Architecture

### Test Framework
No test framework is currently installed. Phase 1 is infrastructure-only (DB schema, Zustand store, PWA config). The behaviors to validate are primarily:
- DB opens and stores/retrieves records correctly
- Zustand persists to localStorage and reads back correctly
- PWA manifest is served at `/manifest.webmanifest`
- Service worker registers and caches the shell
- `navigator.storage.persist()` is called on init

Most of these are browser-environment tests (IndexedDB, ServiceWorker, Storage API) that require a real browser context. Unit testing in Node.js would require IndexedDB mocks (e.g., `fake-indexeddb`).

| Property | Value |
|----------|-------|
| Framework | None installed — Wave 0 must install |
| Config file | None — Wave 0 creates `vitest.config.ts` |
| Quick run command | `pnpm vitest run` (after Wave 0) |
| Full suite command | `pnpm vitest run` (after Wave 0) |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| DATA-01 | DB stores a dose and retrieves it; no network request | unit (with fake-indexeddb) | `pnpm vitest run src/lib/db.test.ts` | Wave 0 |
| DATA-02 | Zustand unit preference persists across store reset | unit | `pnpm vitest run src/lib/store.test.ts` | Wave 0 |
| DATA-03 | Zustand capsuleWeight persists and converts correctly | unit | `pnpm vitest run src/lib/store.test.ts` | Wave 0 |
| DATA-04 | `navigator.storage.persist()` called on AppInit mount | unit (mock navigator) | `pnpm vitest run src/components/AppInit.test.ts` | Wave 0 |

### Sampling Rate
- **Per task commit:** `pnpm vitest run` (full suite is fast in Phase 1)
- **Per wave merge:** `pnpm vitest run`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] Install vitest + @vitest/ui + fake-indexeddb: `pnpm add -D vitest @vitest/coverage-v8 fake-indexeddb`
- [ ] `vitest.config.ts` — configure jsdom environment
- [ ] `src/lib/db.test.ts` — covers DATA-01
- [ ] `src/lib/store.test.ts` — covers DATA-02, DATA-03
- [ ] `src/components/AppInit.test.tsx` — covers DATA-04 (mock navigator.storage)

---

## Sources

### Primary (HIGH confidence)
- Next.js official docs — https://nextjs.org/docs/app/guides/progressive-web-apps — PWA manifest, service worker, security headers
- Next.js official docs — https://nextjs.org/docs/app/api-reference/file-conventions/metadata/manifest — `app/manifest.ts` API
- Dexie.js npm registry — latest version 4.3.0 (confirmed via search results, March 2026)
- dexie-react-hooks npm registry — latest version 4.2.0, SSR fix in 1.1.3+
- Zustand npm registry — latest version 5.0.11 (confirmed via search results, March 2026)
- WebKit blog — https://webkit.org/blog/14403/updates-to-storage-policy/ — Storage API and Safari ITP behavior

### Secondary (MEDIUM confidence)
- https://www.typeonce.dev/article/dexie-js-reactive-local-state-in-react — EntityTable TypeScript pattern (verified against Dexie docs structure)
- https://blog.logrocket.com/dexie-js-indexeddb-react-apps-offline-data-storage/ — Dexie CRUD patterns
- https://adropincalm.com/blog/nextjs-offline-service-worker/ — Hand-written sw.js caching pattern
- MDN Web Docs — https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria — Storage eviction behavior

### Tertiary (LOW confidence)
- GitHub discussions on Zustand persist + Next.js hydration — pattern widely reported, multiple sources agree
- Serwist + Turbopack conflict — reported in search results; consider verifying if Serwist is reconsidered

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — versions confirmed via npm registry, official docs verified
- Architecture: HIGH — patterns confirmed against official Dexie and Next.js docs
- Pitfalls: HIGH — ITP behavior confirmed via WebKit blog; hydration issue confirmed via multiple GitHub issues and official Zustand discussions
- Service worker pattern: MEDIUM — hand-written SW is simple but caching strategy details (which routes to precache) left to Claude's discretion

**Research date:** 2026-03-09
**Valid until:** 2026-06-09 (stable ecosystem — 90 days is safe)
