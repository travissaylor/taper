---
phase: 1
slug: foundation
status: validated
nyquist_compliant: true
wave_0_complete: true
created: 2026-03-09
validated: 2026-03-10
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 4.0.18 + fake-indexeddb 6.2.5 + @testing-library/react 16.3.2 |
| **Config file** | vitest.config.ts |
| **Quick run command** | `pnpm vitest run` |
| **Full suite command** | `pnpm vitest run` |
| **Actual runtime** | ~1 second |

---

## Sampling Rate

- **After every task commit:** Run `pnpm vitest run`
- **After every plan wave:** Run `pnpm vitest run`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 1 second

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 01-01-01 | 01 | 0 | DATA-01 | unit (fake-indexeddb) | `pnpm vitest run src/lib/db.test.ts` | ✅ | ✅ green (11 tests) |
| 01-01-02 | 01 | 0 | DATA-02 | unit | `pnpm vitest run src/lib/store.test.ts` | ✅ | ✅ green (15 tests) |
| 01-01-03 | 01 | 0 | DATA-03 | unit | `pnpm vitest run src/lib/store.test.ts` | ✅ | ✅ green (15 tests) |
| 01-01-04 | 01 | 0 | DATA-04 | unit (mock navigator) | `pnpm vitest run src/components/AppInit.test.tsx` | ✅ | ✅ green (5 tests) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] `pnpm add -D vitest @vitest/coverage-v8 fake-indexeddb` — install test framework
- [x] `vitest.config.ts` — configure jsdom environment
- [x] `src/lib/db.test.ts` — 11 tests for DATA-01 (dose CRUD, craving CRUD, settings, timestamp range)
- [x] `src/lib/store.test.ts` — 15 tests for DATA-02, DATA-03 (unit toggle, capsule weight, initial defaults)
- [x] `src/components/AppInit.test.tsx` — 5 tests for DATA-04 (persist called, SW registered, warn on false)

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

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 5s (actual: ~1s)
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** validated

---

## Validation Audit 2026-03-10

| Metric | Count |
|--------|-------|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |

All 4 requirements (DATA-01 through DATA-04) have automated test coverage. 31 tests across 3 test files, all green. No gaps to fill — VALIDATION.md updated from draft to validated status.
