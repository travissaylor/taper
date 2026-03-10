# Phase 1: Foundation - Context

**Gathered:** 2026-03-09
**Status:** Ready for planning

<domain>
## Phase Boundary

Set up the local-first data layer so all subsequent phases can store and retrieve user data on-device with no server, no accounts, and no risk of silent browser eviction. Includes Dexie IndexedDB schema, Zustand preferences store, PWA manifest, and storage persistence request.

</domain>

<decisions>
## Implementation Decisions

### Data Storage Architecture
- Dexie.js for all time-series data (doses, cravings, settings) — single typed instance in `src/lib/db.ts`
- Zustand with persist middleware for lightweight preferences only (unit toggle, capsule weight, onboarding state) — stored in localStorage
- No mixing of record data into localStorage (5MB cap, no querying)
- Schema versioning from day one — Dexie migrations for all table changes

### Database Schema
- `doses` table: id, amount, unit, gramsEquivalent, timestamp, mood (optional)
- `cravings` table: id, intensity (optional 1-5), timestamp
- `settings` table: key-value for app configuration that doesn't fit Zustand (e.g., baseline data)
- All timestamps stored as ISO 8601 strings for timezone safety

### Storage Persistence
- Call `navigator.storage.persist()` on app init — critical for Safari ITP 7-day eviction prevention
- If persist returns false, show a gentle non-blocking notice suggesting Home Screen install
- No hard gate on persistence failure — app still works, just with eviction risk

### PWA Configuration
- Use Next.js native `app/manifest.ts` for PWA manifest — no third-party PWA package
- Hand-written `public/sw.js` for basic offline shell caching — no Serwist/Workbox for MVP
- App name: "Taper", short name: "Taper", theme color aligned with calm/green palette from product vision
- Offline capability: cache app shell on first visit; data layer works offline via IndexedDB

### SSR/Hydration Safety
- All IndexedDB reads via `useLiveQuery` from `dexie-react-hooks` (client-side only)
- Build a `useHasMounted` hook early for Zustand persisted state reads — prevents hydration mismatch
- Server Components for layout/metadata only; all data-touching components are Client Components

### Unit Configuration
- Settings screen for grams vs capsules preference and capsule weight (grams per capsule)
- Stored in Zustand (persisted to localStorage) for instant access across components
- Default unit: grams; default capsule weight: 0.5g (adjustable)

### Claude's Discretion
- Exact Dexie table index configuration (optimize for common queries: by date range, by day)
- Service worker caching strategy details (which routes to precache)
- Zustand store structure and naming conventions
- Whether to use `output: 'export'` for static site generation (evaluate trade-offs)

</decisions>

<specifics>
## Specific Ideas

- App should feel like a "calm, non-judgmental logbook" — even the settings/setup screens should reflect this tone
- Product overview specifies green/nature aesthetic ("🌿 Taper")
- Unit toggle should remember preference and be fast — users shouldn't think about it after first setup

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/app/layout.tsx`: Root layout with Geist fonts — update metadata for Taper branding
- `src/app/globals.css`: Tailwind CSS v4 with dark mode support via CSS variables
- `next.config.ts`: Empty config — ready for PWA and output configuration

### Established Patterns
- App Router with Server Components by default, `"use client"` for interactivity
- Tailwind CSS utility classes for all styling
- TypeScript strict mode enabled

### Integration Points
- `src/app/layout.tsx` — add providers (Zustand context if needed), update metadata
- `next.config.ts` — configure PWA headers, potentially `output: 'export'`
- `src/app/globals.css` — extend with Taper color palette (calm greens, neutral tones)
- New: `src/lib/db.ts` — Dexie instance, `src/lib/store.ts` — Zustand store

</code_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 01-foundation*
*Context gathered: 2026-03-09*
