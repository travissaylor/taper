---
phase: 10
slug: pwa-icons-favicon-and-offline-support-with-iphone-focus
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-11
---

# Phase 10 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.x + jsdom + @testing-library/react |
| **Config file** | `vitest.config.ts` |
| **Quick run command** | `pnpm test` |
| **Full suite command** | `pnpm test` |
| **Estimated runtime** | ~10 seconds |

---

## Sampling Rate

- **After every task commit:** Run `pnpm test`
- **After every plan wave:** Run `pnpm test`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 10 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 10-01-01 | 01 | 1 | Icon design | unit | `pnpm test` | ❌ W0 | ⬜ pending |
| 10-01-02 | 01 | 1 | apple-icon.png | smoke | agent-browser verification | N/A | ⬜ pending |
| 10-01-03 | 01 | 1 | Manifest icons | unit | `pnpm test` | ❌ W0 | ⬜ pending |
| 10-02-01 | 02 | 1 | SW _next/static caching | unit | `pnpm test -- sw` | ❌ W0 | ⬜ pending |
| 10-02-02 | 02 | 1 | SW cache versioning | unit | `pnpm test -- sw` | ❌ W0 | ⬜ pending |
| 10-02-03 | 02 | 1 | Offline HTML fallback | integration | agent-browser verification | N/A | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/components/__tests__/sw.test.js` — unit tests for service worker fetch handler logic (cache-first for `_next/static`, network-first for navigation)
- [ ] Manifest icon validation tests — verify correct `purpose` entries

*Existing infrastructure covers AppInit SW registration testing.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| iOS home screen icon appearance | apple-icon.png | Requires real iOS device/simulator | Add to home screen on iPhone, verify teal icon with "T" appears |
| Offline app loading | SW caching | Requires network disconnection | Open app, go offline in DevTools, reload — app should load |
| Maskable icon safe zone | icon-512-maskable.png | Visual verification | Check in Chrome DevTools > Application > Manifest that maskable icon fits safe zone |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 10s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
