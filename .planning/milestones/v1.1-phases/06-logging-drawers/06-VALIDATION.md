---
phase: 6
slug: logging-drawers
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-10
---

# Phase 6 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.0.18 + @testing-library/react 16.3.2 |
| **Config file** | vitest.config.ts (root) |
| **Quick run command** | `pnpm test` |
| **Full suite command** | `pnpm test` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `pnpm test`
- **After every plan wave:** Run `pnpm test`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 06-01-01 | 01 | 1 | DLOG-01 | unit | `pnpm test DoseDrawer` | ❌ W0 | ⬜ pending |
| 06-01-02 | 01 | 1 | DLOG-01 | unit | `pnpm test DoseDrawer` | ❌ W0 | ⬜ pending |
| 06-01-03 | 01 | 1 | DLOG-02 | unit | `pnpm test DoseDrawer` | ❌ W0 | ⬜ pending |
| 06-01-04 | 01 | 1 | DLOG-02 | unit | `pnpm test DoseDrawer` | ❌ W0 | ⬜ pending |
| 06-01-05 | 01 | 1 | DLOG-03 | unit | `pnpm test DoseDrawer` | ❌ W0 | ⬜ pending |
| 06-01-06 | 01 | 1 | DLOG-03 | unit | `pnpm test DoseDrawer` | ❌ W0 | ⬜ pending |
| 06-01-07 | 01 | 1 | DLOG-04 | unit | `pnpm test DoseDrawer` | ❌ W0 | ⬜ pending |
| 06-02-01 | 02 | 1 | CRAV-04 | unit | `pnpm test CravingDrawer` | ❌ W0 | ⬜ pending |
| 06-02-02 | 02 | 1 | CRAV-04 | unit | `pnpm test CravingDrawer` | ❌ W0 | ⬜ pending |
| 06-02-03 | 02 | 1 | CRAV-05 | unit | `pnpm test CravingDrawer` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/components/DoseDrawer.test.tsx` — stubs for DLOG-01, DLOG-02, DLOG-03, DLOG-04
- [ ] `src/components/CravingDrawer.test.tsx` — stubs for CRAV-04, CRAV-05

*Existing infrastructure covers framework needs — Vitest + @testing-library/react already installed.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Confirm button visible above keyboard on iPhone | DLOG-01 | Physical device keyboard interaction | Open drawer on iOS Safari, tap input, verify confirm button is not buried |
| Drawer slides up with animation | DLOG-01 | Visual animation quality | Open drawer, observe slide-up animation is smooth |
| Device numeric keyboard appears | DLOG-01 | Platform keyboard behavior | Open drawer on mobile, verify numeric keyboard shows |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 5s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
