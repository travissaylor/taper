# Phase 10: PWA Icons, Favicon, and Offline Support with iPhone Focus - Research

**Researched:** 2026-03-11
**Domain:** Progressive Web App (PWA) — icons, manifests, service workers, iOS Safari
**Confidence:** HIGH

## Summary

The project already has a basic PWA skeleton (manifest.ts, sw.js, AppInit.tsx) from v1.0, but it has several significant gaps that prevent a good iPhone home-screen experience. The current icons are plain green squares with no design, there is no `apple-touch-icon` (which iOS requires independently of the manifest), and the service worker only caches two HTML shell URLs instead of the static JS/CSS assets that make the app actually work offline.

The biggest iPhone-specific issue is that iOS Safari does not use manifest icons for the home screen shortcut — it requires a `<link rel="apple-touch-icon">` tag or the Next.js `app/apple-icon.png` file convention. Without this, iOS generates a screenshot of the page as the home screen icon, which is essentially useless. The recommended icon for iOS is 180×180px, full-bleed (no pre-rounded corners; iOS applies them automatically).

The second major gap is the offline service worker. The current `sw.js` caches only `'/'` and `'/settings'`, but all the JavaScript and CSS that actually runs the app lives in `_next/static/`. Without caching those, the app will not load offline at all. The fix is a cache-first strategy for `_next/static` chunks combined with a network-first (or stale-while-revalidate) strategy for HTML navigation. The existing `navigator.storage.persist()` call in AppInit.tsx is the correct mitigation for iOS's 7-day storage eviction — this is already in place and does not need to change.

**Primary recommendation:** Add a properly designed 180×180 `apple-icon.png` using Next.js file convention, create a real icon design for the existing 192/512 PNGs, and expand the service worker to cache `_next/static` assets on install using a cache-first strategy.

## Current State Audit

What is ALREADY in the project (do not rebuild):

| File | What it does | Status |
|------|-------------|--------|
| `public/sw.js` | Shell cacher, registers on AppInit | Functional but incomplete — only 2 URLs cached |
| `public/icon-192.png` | 192×192 PNG | Exists but plain green — no design |
| `public/icon-512.png` | 512×512 PNG | Exists but plain green — no design, marked `maskable` incorrectly |
| `src/app/manifest.ts` | Next.js manifest route | Exists, missing `any`/`maskable` split |
| `src/app/favicon.ico` | ICO file with 16px+32px | Exists |
| `src/app/layout.tsx` | Sets `theme-color` via `other:{}` | Works but uses workaround |
| `src/components/AppInit.tsx` | SW registration + `navigator.storage.persist()` | Correct — no changes needed |

What is MISSING:

- `src/app/apple-icon.png` (180×180) — iOS home screen icon
- `_next/static` caching in `sw.js`
- Proper icon design (letter "T" on teal background, or similar)
- Separate `any` and `maskable` icon entries in manifest

## Standard Stack

### Core
| Library/API | Version | Purpose | Why Standard |
|-------------|---------|---------|--------------|
| Next.js file convention `apple-icon.png` | Next.js 16.x | Auto-generates `<link rel="apple-touch-icon">` | Built-in, zero config |
| Cache API (vanilla) | Web standard | Service worker caching | No library needed for this use case |
| `navigator.storage.persist()` | Web standard | Prevent iOS 7-day eviction | Already in AppInit.tsx |

### Supporting
| Tool | Purpose | When to Use |
|------|---------|-------------|
| `realfavicongenerator.net` | Generate multi-size icon set | If using static image files instead of code generation |
| Next.js `ImageResponse` + `next/og` | Programmatically generate icons | When you want to generate icons from code |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `app/apple-icon.png` file convention | `<link rel="apple-touch-icon">` in layout.tsx head | File convention is cleaner; metadata API handles it automatically |
| Hand-written SW cache list | `@serwist/next` or `next-pwa` | Libraries add webpack dependency; manual SW is sufficient for this app's simple needs |
| Programmatic `ImageResponse` icon | Static PNG file | PNG file is simpler; no need for dynamic generation |

**Installation:** No new packages needed.

## Architecture Patterns

### Next.js Apple Icon File Convention (HIGH confidence)

Place `apple-icon.png` (or `.jpg`, `.jpeg`) directly in `src/app/`. Next.js automatically injects:

```html
<link rel="apple-touch-icon" href="/apple-icon?<hash>" type="image/png" sizes="180x180" />
```

Source: [Next.js official docs — favicon, icon, apple-icon](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/app-icons)

The file must be in `src/app/` (not `public/`). Supported types: `.jpg`, `.jpeg`, `.png`.

### Icon Design Requirements

**For iOS (`apple-icon.png`, 180×180):**
- Full-bleed: fill the entire 180×180 square — iOS applies rounded corners automatically
- Do NOT pre-round the corners — iOS does it
- No transparency — iOS does not support transparent icons; transparent areas render as black
- Recommended: teal background (#0d9488) with white letter "T" or a simple app logo
- This exact image appears as the home screen icon

**For Android manifest icons (`icon-192.png` and `icon-512.png`):**
- Two `purpose` entries needed: `"any"` and `"maskable"`
- For `maskable`: keep critical content within the central 80% (40% radius safe zone); the outer 20% may be cropped
- Current icons have no safe-zone consideration — the plain green fill works accidentally, but a real logo needs safe-zone padding
- Best practice: provide separate files for `any` vs `maskable`, or use one file for both if design fills safely

**Manifest icon entries (correct pattern):**
```typescript
// Source: https://nextjs.org/docs/app/api-reference/file-conventions/metadata/manifest
icons: [
  {
    src: '/icon-192.png',
    sizes: '192x192',
    type: 'image/png',
    purpose: 'any',
  },
  {
    src: '/icon-512.png',
    sizes: '512x512',
    type: 'image/png',
    purpose: 'any',
  },
  {
    src: '/icon-512-maskable.png',
    sizes: '512x512',
    type: 'image/png',
    purpose: 'maskable',
  },
],
```

Or use a single file for both if the design naturally has safe-zone padding:
```typescript
purpose: 'any maskable',
```

### Service Worker — Expanded Offline Strategy (HIGH confidence)

The current `sw.js` caches only the HTML shell. For true offline support, `_next/static` assets must be cached.

**Problem with current implementation:** On install, caching `'/'` and `'/settings'` fetches the HTML, but the JS/CSS files referenced in that HTML (under `/_next/static/`) are not cached. When offline, the browser loads the HTML from cache but fails to load any scripts, so the app renders a blank page.

**Correct approach:**
1. Cache the app shell HTML pages on install (already done)
2. Cache `_next/static` chunks using a runtime cache-first strategy (add on first fetch, serve from cache thereafter)
3. For navigation requests (HTML), use network-first with cache fallback

```javascript
// Source: MDN Service Worker API + Next.js PWA guide
const CACHE_NAME = 'taper-shell-v2'; // increment version on deploy
const SHELL_URLS = ['/', '/settings', '/history', '/progress'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (event.request.url.includes('_next/webpack-hmr')) return;

  const url = new URL(event.request.url);

  // Cache-first for static assets (_next/static)
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        });
      })
    );
    return;
  }

  // Cache-first for manifest and other public assets
  if (url.pathname.startsWith('/icon') || url.pathname === '/manifest.webmanifest') {
    event.respondWith(
      caches.match(event.request).then((cached) => cached || fetch(event.request))
    );
    return;
  }

  // Network-first for HTML navigation — fall back to cached shell
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
```

**Cache versioning:** Increment `CACHE_NAME` on each deploy to invalidate stale chunks. The activate handler deletes all old caches automatically.

**iOS 50MB limit consideration:** `_next/static` chunks for this app will be well under 50MB. No special handling needed.

### Favicon (No Changes Needed)

The existing `src/app/favicon.ico` (16×32px ICO) is adequate. Next.js handles it automatically via the file convention. No changes needed.

### theme-color in layout.tsx (Minor Fix)

Current code uses `other: { 'theme-color': '#0d9488' }` as a workaround. The correct typed API:

```typescript
// Source: https://nextjs.org/docs/app/api-reference/functions/generate-metadata
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0d9488',  // move here from metadata.other
};

export const metadata: Metadata = {
  title: 'Taper',
  description: 'A calm, private kratom taper tracker',
  // remove the 'other' field
};
```

This is a minor cleanup — both approaches produce the same `<meta name="theme-color">` tag. Fix it since we are in this file anyway.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Apple touch icon | Custom `<link>` tag in layout.tsx head | `src/app/apple-icon.png` file convention | Next.js handles the tag automatically, including cache busting |
| Icon generation | Custom canvas/imagemagick scripts | Static PNG files (simple) or `ImageResponse` (dynamic) | For a static design, a well-crafted PNG is simpler and more predictable |
| Full PWA library | `next-pwa`, `@serwist/next` | Hand-written `sw.js` (already present) | These libraries require webpack config; app already has a working SW |

**Key insight:** This app's PWA needs are simple (local-only, no push notifications per REQUIREMENTS.md). A hand-written service worker is the right tool — don't add a workbox library for this.

## Common Pitfalls

### Pitfall 1: iOS ignores manifest icons
**What goes wrong:** Developer adds icons to manifest.json, tests on Android (where it works), ships — iOS home screen shows a screenshot of the page.
**Why it happens:** iOS Safari has always used its own `apple-touch-icon` mechanism, independent of the W3C manifest spec.
**How to avoid:** Always provide `apple-icon.png` in `src/app/` OR `<link rel="apple-touch-icon">` in the HTML head.
**Warning signs:** Home screen icon looks like a blurry app screenshot.

### Pitfall 2: Transparent icons on iOS
**What goes wrong:** Icon has transparent background — iOS renders transparent areas as black, resulting in an ugly icon.
**How to avoid:** Use a solid background color for `apple-icon.png`. The project's teal (#0d9488) is the natural choice.

### Pitfall 3: Pre-rounding corners
**What goes wrong:** Designer rounds the icon corners before export. iOS then rounds them again, resulting in over-rounded corners.
**How to avoid:** Export the icon as a square with sharp corners. iOS applies its own squircle mask.

### Pitfall 4: Service worker caches HTML but not JS
**What goes wrong:** App loads blank/broken page offline despite having a service worker.
**Why it happens:** Caching only the HTML shell leaves all the `_next/static` JavaScript uncached. The HTML contains `<script src="/_next/static/...">` tags that 404 offline.
**How to avoid:** Add a runtime cache-first handler for `/_next/static/` URL prefix.
**Warning signs:** App shows blank white page offline; DevTools Network tab shows `_next/static` requests as `(failed)`.

### Pitfall 5: Incorrect `maskable` purpose on current icon
**What goes wrong:** `icon-512.png` is marked `purpose: 'maskable'` in the manifest, but the icon is a plain green square that fills the entire 512px area. If a real logo is added that fills the full square, Android will crop the edges. Conversely, if padding is added for maskable safe zones, the `any` use will show a tiny logo in a sea of padding.
**How to avoid:** Either (a) provide two separate files — one full-bleed for `any`, one padded for `maskable` — or (b) design a logo that naturally fits within the 80% safe zone so one file works for both.

### Pitfall 6: SW cache version not incremented
**What goes wrong:** Deploy new code — old JS chunks serve from the stale service worker cache.
**How to avoid:** Always increment `CACHE_NAME` on deploy (e.g., `taper-shell-v1` → `taper-shell-v2`). The activate handler deletes the old cache.

### Pitfall 7: iOS storage eviction (already mitigated)
**What goes wrong:** iOS evicts PWA storage (IndexedDB + Cache) after 7 days of non-use unless persistent storage is granted.
**Status:** Already mitigated. `AppInit.tsx` calls `navigator.storage.persist()` on every mount. Safari 17+ fully supports this API. No changes needed.
Source: [WebKit blog — Updates to Storage Policy](https://webkit.org/blog/14403/updates-to-storage-policy/)

## Code Examples

### Next.js apple-icon file convention
```
src/app/apple-icon.png   ← 180×180 PNG, teal background, placed here
```
Next.js auto-generates:
```html
<link rel="apple-touch-icon" href="/apple-icon?abc123" type="image/png" sizes="180x180" />
```
Source: [Next.js docs — apple-icon file convention](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/app-icons)

### Manifest with correct purpose split
```typescript
// src/app/manifest.ts
icons: [
  { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
  { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
  { src: '/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
],
```

### Checking installed (standalone) state on iOS
```typescript
// Useful for "Add to Home Screen" hint banners
const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
```
Source: [Next.js PWA guide](https://nextjs.org/docs/app/guides/progressive-web-apps)

## State of the Art

| Old Approach | Current Approach | Impact |
|--------------|------------------|--------|
| Multiple `apple-touch-icon` sizes (57, 72, 76, 114, 120, 144, 152, 180) | Single 180×180 (iOS auto-downscales) | Massively simplified |
| `apple-mobile-web-app-capable` meta tag | Not needed / deprecated in favor of manifest | Remove if present |
| `next-pwa` / `next-offline` workbox wrappers | Hand-written SW or `@serwist/next` | next-pwa is unmaintained; serwist is the successor |
| Separate maskable icon generator step | Design within safe zone, single file | Simpler workflow |

**Deprecated/outdated:**
- `apple-mobile-web-app-capable`: Deprecated; causes poor experience compared to manifest `display: standalone`. This tag is NOT present in this project (confirmed).
- Multiple legacy apple-touch-icon sizes: One 180×180 is sufficient for all modern iOS devices.

## Open Questions

1. **Icon design — what should "T" look like?**
   - What we know: teal brand color is #0d9488; the app is named "Taper"; minimal aesthetic
   - What's unclear: A letter "T" in white on teal is obvious but needs to be actually created as a PNG asset
   - Recommendation: Create a simple white "T" (or stylized leaf/droplet shape) centered on teal background; use consistent design across apple-icon.png, icon-192.png, and icon-512.png

2. **Do we need a maskable-specific variant?**
   - What we know: Current icon-512.png is incorrectly marked maskable; a plain color fill works by accident
   - What's unclear: If the new design fills the full canvas (good for `any`) it will have edge cropping as `maskable`
   - Recommendation: If the new design has the logo centered with some margin, one file can serve both purposes with `purpose: 'any maskable'`. If the logo is large and edge-to-edge, provide two files.

3. **Should there be an offline fallback page?**
   - What we know: The SW currently falls back to cached HTML; if HTML isn't cached for a route, it 404s offline
   - What's unclear: How gracefully the app handles this (it may be fine for the 4 main routes)
   - Recommendation: Cache all 4 route HTML shells on install (`/`, `/settings`, `/history`, `/progress`); this covers all reachable routes

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.x + jsdom + @testing-library/react |
| Config file | `vitest.config.ts` |
| Quick run command | `pnpm test` |
| Full suite command | `pnpm test` |

### Phase Requirements → Test Map

Phase 10 requirements are not yet formally defined (TBD in REQUIREMENTS.md), but the testable behaviors are:

| Behavior | Test Type | Automated Command | File Exists? |
|----------|-----------|-------------------|-------------|
| `apple-icon.png` placed in `src/app/` and generates correct `<link>` tag | integration/smoke | Visual verification via agent-browser | N/A — file convention |
| Service worker registers with updated `sw.js` | unit | `pnpm test -- AppInit` | ✅ `src/components/AppInit.test.tsx` |
| `_next/static` URLs are handled by cache-first in SW | unit (SW logic test) | `pnpm test -- sw` | ❌ Wave 0 |
| Manifest contains valid icon entries with `purpose` | integration | manual/lighthouse | N/A |
| `theme-color` moved to `viewport.themeColor` | lint/snapshot | N/A | N/A |

### Sampling Rate
- **Per task commit:** `pnpm test`
- **Per wave merge:** `pnpm test`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `src/components/__tests__/sw.test.js` — unit tests for service worker fetch handler logic (cache-first for `_next/static`, network-first for navigation)

Note: The service worker runs in a `ServiceWorkerGlobalScope` context, not jsdom. SW unit tests require a mock of `self`, `caches`, and `fetch`. This is testable but requires careful mock setup. The existing `AppInit.test.tsx` already mocks `navigator.serviceWorker.register` — the SW file itself is untested today.

## Sources

### Primary (HIGH confidence)
- [Next.js official docs — PWA guide](https://nextjs.org/docs/app/guides/progressive-web-apps) — manifest, SW, install prompt patterns (verified current, lastUpdated 2026-02-27)
- [Next.js official docs — apple-icon file convention](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/app-icons) — file convention API, version history (verified current, lastUpdated 2026-02-27)
- [WebKit blog — Updates to Storage Policy](https://webkit.org/blog/14403/updates-to-storage-policy/) — iOS persistent storage grant behavior

### Secondary (MEDIUM confidence)
- [MDN — PWA Caching](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Caching) — cache-first, network-first strategy descriptions
- [Evil Martians — How to Favicon in 2026](https://evilmartians.com/chronicles/how-to-favicon-in-2021-six-files-that-fit-most-needs) — modern favicon minimal set
- [Chrome Lighthouse — apple-touch-icon](https://developer.chrome.com/docs/lighthouse/pwa/apple-touch-icon) — iOS icon requirement documentation

### Tertiary (LOW confidence)
- [PWA iOS Limitations — magicbell.com](https://www.magicbell.com/blog/pwa-ios-limitations-safari-support-complete-guide) — iOS storage limits, 50MB Cache API cap (single source, unverified)
- [firt.dev — iOS PWA compatibility](https://firt.dev/notes/pwa-ios/) — iOS PWA behavior notes (community source)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — Next.js file convention is official, verified against current docs (2026-02-27)
- Architecture: HIGH — SW patterns are web standards, verified against MDN and official Next.js PWA guide
- Icon requirements: HIGH — apple-touch-icon requirement verified via Lighthouse docs and Next.js file convention
- Pitfalls: HIGH for iOS icon/transparency/rounding (web standard behavior); MEDIUM for 50MB cache limit (single community source)

**Research date:** 2026-03-11
**Valid until:** 2026-09-11 (stable web standards; Next.js file convention API unlikely to change)
