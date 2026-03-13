---
phase: 10-pwa-icons-favicon-and-offline-support-with-iphone-focus
plan: "01"
subsystem: ui
tags: [pwa, icons, manifest, ios, android, favicon]

# Dependency graph
requires: []
provides:
  - apple-icon.png (180x180) for iOS home screen via Next.js file convention
  - icon-192.png and icon-512.png redesigned with teal+T branding
  - icon-512-maskable.png with safe-zone padding for Android maskable purpose
  - manifest.ts with 3 icon entries split by purpose (any/any/maskable)
  - themeColor properly placed in viewport export (not metadata.other workaround)
affects:
  - future PWA phases (offline support)

# Tech tracking
tech-stack:
  added: [Python Pillow (for icon generation script, deleted after use)]
  patterns: [Next.js file convention apple-icon.png auto-generates apple-touch-icon link tag]

key-files:
  created:
    - src/app/apple-icon.png
    - public/icon-512-maskable.png
  modified:
    - public/icon-192.png
    - public/icon-512.png
    - src/app/manifest.ts
    - src/app/layout.tsx

key-decisions:
  - "Used Python Pillow with Helvetica.ttc to generate PNG icons programmatically (ImageMagick not available, canvas npm package not installed)"
  - "manifest.ts icon purpose split: icon-192 and icon-512 are purpose=any; icon-512-maskable is purpose=maskable"
  - "themeColor moved from metadata.other hack to proper viewport.themeColor export per Next.js convention"

patterns-established:
  - "PWA icon set: apple-icon.png in src/app/ (Next.js file convention), icon-*.png in public/"
  - "Maskable icon uses 45% T height vs 60% for any-purpose icons to stay within safe zone"

requirements-completed: [PWA-01, PWA-02, PWA-03]

# Metrics
duration: 8min
completed: 2026-03-11
---

# Phase 10 Plan 01: PWA Icons and Manifest Summary

**Teal+T brand icons for iOS (apple-touch-icon) and Android (manifest with any/maskable purpose split), with theme-color moved to proper Next.js viewport export**

## Performance

- **Duration:** ~8 min
- **Started:** 2026-03-11T21:10:00Z
- **Completed:** 2026-03-11T21:18:00Z
- **Tasks:** 2
- **Files modified:** 6

## Accomplishments
- Generated 4 PNG icon files with teal background (#0d9488) and white "T" using Helvetica — replaces blank/placeholder icons
- iOS home screen now shows proper apple-touch-icon via Next.js src/app/apple-icon.png file convention
- Android manifest now has explicit purpose split: any icons (192, 512) and separate maskable icon with safe-zone padding
- Cleaned up theme-color placement from metadata.other workaround to proper viewport.themeColor

## Task Commits

Each task was committed atomically:

1. **Task 1: Generate icon PNGs and add apple-icon** - `123dbac` (feat)
2. **Task 2: Update manifest.ts icon entries and fix layout.tsx theme-color** - `84b9a6d` (feat)

**Plan metadata:** (docs commit follows)

## Files Created/Modified
- `src/app/apple-icon.png` - 180x180 iOS home screen icon, teal+T, Next.js auto-generates apple-touch-icon link
- `public/icon-192.png` - 192x192 Android manifest icon (purpose: any), redesigned with teal+T
- `public/icon-512.png` - 512x512 Android manifest icon (purpose: any), redesigned with teal+T
- `public/icon-512-maskable.png` - 512x512 maskable icon with 45% T height for safe-zone padding
- `src/app/manifest.ts` - Updated icons array with 3 entries and explicit purpose values
- `src/app/layout.tsx` - Moved themeColor from metadata.other to viewport export

## Decisions Made
- Used Python Pillow with system Helvetica.ttc font for icon generation (ImageMagick not available, canvas npm not installed). Script deleted after PNG generation — PNGs are the deliverable.
- Maskable icon uses 45% T height (vs 60% for any-purpose) to ensure the letter stays within the Android safe zone during circular/rounded masking.
- manifest.ts icon purpose: icon-192 and icon-512 both use `purpose: 'any'` (was previously only icon-512 with incorrect `purpose: 'maskable'`). New icon-512-maskable.png correctly carries maskable purpose.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None — PIL (Pillow) was installed via pip3 and icon generation completed successfully on first attempt.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- PWA icon set complete and correct for iOS and Android
- Build passes cleanly with all 4 icon files present
- Ready for Phase 10 Plan 02 (offline support / service worker) if planned

---
*Phase: 10-pwa-icons-favicon-and-offline-support-with-iphone-focus*
*Completed: 2026-03-11*
