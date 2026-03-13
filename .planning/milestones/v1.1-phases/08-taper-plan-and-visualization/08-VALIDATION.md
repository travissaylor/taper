---
phase: 8
slug: taper-plan-and-visualization
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-11
---

# Phase 8 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 4.0.18 |
| **Config file** | vitest.config.ts |
| **Quick run command** | `pnpm test -- --run src/lib/taperCalc.test.ts` |
| **Full suite command** | `pnpm test` |
| **Estimated runtime** | ~10 seconds |

---

## Sampling Rate

- **After every task commit:** Run `pnpm test -- --run src/lib/taperCalc.test.ts`
- **After every plan wave:** Run `pnpm test`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 15 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 8-01-01 | 01 | 1 | TPLN-02 | unit | `pnpm test -- --run src/lib/taperCalc.test.ts` | ❌ W0 | ⬜ pending |
| 8-01-02 | 01 | 1 | TPLN-03 | unit | `pnpm test -- --run src/lib/taperCalc.test.ts` | ❌ W0 | ⬜ pending |
| 8-02-01 | 02 | 1 | TPLN-01 | unit | `pnpm test -- --run src/components/TaperSetupScreen.test.tsx` | ❌ W0 | ⬜ pending |
| 8-03-01 | 03 | 2 | TPLN-04 | unit | `pnpm test -- --run src/app/settings/page.test.tsx` | ❌ W0 | ⬜ pending |
| 8-04-01 | 04 | 2 | TPLN-05 | unit | `pnpm test -- --run src/components/TaperChart.test.tsx` | ❌ W0 | ⬜ pending |
| 8-04-02 | 04 | 2 | TPLN-06 | unit | `pnpm test -- --run src/components/TaperChart.test.tsx` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/lib/taperCalc.test.ts` — rewrite from scratch for new linear model (covers TPLN-02, TPLN-03)
- [ ] `src/components/TaperSetupScreen.test.tsx` — stubs for TPLN-01
- [ ] `src/components/TaperChart.test.tsx` — stubs for TPLN-05, TPLN-06
- [ ] `src/app/settings/page.test.tsx` — stubs for TPLN-04

*`fake-indexeddb` already in devDependencies; Dexie mocking pattern established.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Visual chart rendering with distinct colors for past/future | TPLN-05 | Canvas rendering not unit-testable | Open Progress page, verify two line colors visible |
| Setup screen gate prevents app access until taper configured | TPLN-01 | Hydration/routing interaction | Fresh browser, clear storage, verify setup screen appears |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 15s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
