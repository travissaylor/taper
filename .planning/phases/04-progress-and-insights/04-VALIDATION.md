---
phase: 4
slug: progress-and-insights
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-10
---

# Phase 4 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest ^4.0.18 + jsdom |
| **Config file** | `vitest.config.ts` (root) |
| **Quick run command** | `npm test -- --reporter=dot` |
| **Full suite command** | `npm test` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm test -- --reporter=dot`
- **After every plan wave:** Run `npm test`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 4-01-01 | 01 | 0 | PROG-01 | unit | `npm test -- useProgressData` | ❌ W0 | ⬜ pending |
| 4-01-02 | 01 | 0 | PROG-02 | unit | `npm test -- useFirstDoseDelay` | ❌ W0 | ⬜ pending |
| 4-01-03 | 01 | 0 | PROG-03, INSI-01, INSI-02, INSI-03 | unit | `npm test -- insightEngine` | ❌ W0 | ⬜ pending |
| 4-02-01 | 02 | 1 | PROG-01 | unit | `npm test -- useProgressData` | ❌ W0 | ⬜ pending |
| 4-02-02 | 02 | 1 | PROG-02 | unit | `npm test -- useFirstDoseDelay` | ❌ W0 | ⬜ pending |
| 4-02-03 | 02 | 1 | PROG-03 | unit | `npm test -- insightEngine` | ❌ W0 | ⬜ pending |
| 4-02-04 | 02 | 1 | INSI-01, INSI-02, INSI-03 | unit | `npm test -- insightEngine` | ❌ W0 | ⬜ pending |
| 4-03-01 | 03 | 2 | PROG-04 | grep | `grep -r "text-red\|bg-red\|border-red" src/components/*Chart* src/components/*Card*` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/hooks/useProgressData.test.ts` — stubs for PROG-01 (daily grams aggregation, zero-fill)
- [ ] `src/hooks/useFirstDoseDelay.test.ts` — stubs for PROG-02 (first dose hour per day)
- [ ] `src/lib/insightEngine.test.ts` — stubs for PROG-03, INSI-01, INSI-02, INSI-03

*Vitest + jsdom + fake-indexeddb already installed — no new framework setup needed.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Chart renders visually correct bars and reference line | PROG-01 | jsdom cannot layout SVG | Open /progress with 14+ days of data, verify bar chart shows teal bars with dashed goal line |
| Dose delay chart Y-axis shows local hours correctly | PROG-02 | Timezone-dependent display | Open /progress, verify first-dose times match user's local clock |
| No red/failure language anywhere on progress page | PROG-04 | Visual/copy review | Scan all text and colors on /progress page |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 5s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
