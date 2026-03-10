---
phase: 1
slug: foundation
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-09
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (Wave 0 installs) |
| **Config file** | vitest.config.ts (Wave 0 creates) |
| **Quick run command** | `pnpm vitest run` |
| **Full suite command** | `pnpm vitest run` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `pnpm vitest run`
- **After every plan wave:** Run `pnpm vitest run`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 01-01-01 | 01 | 0 | DATA-01 | unit (fake-indexeddb) | `pnpm vitest run src/lib/db.test.ts` | ❌ W0 | ⬜ pending |
| 01-01-02 | 01 | 0 | DATA-02 | unit | `pnpm vitest run src/lib/store.test.ts` | ❌ W0 | ⬜ pending |
| 01-01-03 | 01 | 0 | DATA-03 | unit | `pnpm vitest run src/lib/store.test.ts` | ❌ W0 | ⬜ pending |
| 01-01-04 | 01 | 0 | DATA-04 | unit (mock navigator) | `pnpm vitest run src/components/AppInit.test.tsx` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `pnpm add -D vitest @vitest/coverage-v8 fake-indexeddb` — install test framework
- [ ] `vitest.config.ts` — configure jsdom environment
- [ ] `src/lib/db.test.ts` — stubs for DATA-01
- [ ] `src/lib/store.test.ts` — stubs for DATA-02, DATA-03
- [ ] `src/components/AppInit.test.tsx` — stubs for DATA-04

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| PWA installs from browser | DATA-01 | Requires real browser with Lighthouse | Open Chrome DevTools → Application → Manifest, verify installability |
| Service worker caches shell | DATA-01 | Requires real browser service worker context | Open DevTools → Application → Service Workers, verify registration |
| Offline launch after first visit | DATA-01 | Requires network disconnect test | Load app → go offline → reload → verify app shell renders |
| `storage.persist()` returns true | DATA-04 | Requires real Storage API (not mockable in jsdom) | Open DevTools → Application → Storage → verify persistent flag |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 5s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
