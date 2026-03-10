# Feature Research

**Domain:** Substance reduction / habit tracker — private, local-first kratom taper app
**Researched:** 2026-03-09
**Confidence:** HIGH (core UX patterns), MEDIUM (kratom-specific clinical nuances)

---

## Feature Landscape

### Table Stakes (Users Expect These)

Features that a user who has tried any recovery, habit, or health tracking app will assume exist. Missing these makes the product feel unfinished or untrustworthy.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Quick dose log entry | Every comparable app has a fast "log it now" flow; friction at logging time = data gaps | MEDIUM | Numpad-style entry is the mobile standard for numeric health inputs; toggle between grams and capsules must be persistent across sessions |
| Today screen with running totals | Users need a single glance to know "am I on track?" without mental arithmetic | LOW | Show doses taken, grams consumed, time since last dose, and target for today — all on one screen |
| Historical log view | Users need to verify past entries and audit themselves | LOW | Chronological list; editable entries; no deletion restriction (data integrity over forced honesty) |
| Weekly consumption chart | Recovery apps universally show week-over-week trend; absence signals the app isn't serious | MEDIUM | Bar chart by day, with target line overlay; 7-day and 30-day views |
| Onboarding / baseline capture | Without a baseline, any reduction target is invented; users expect apps to establish a starting point | MEDIUM | Industry consensus: measure first, set goals second; week-long baseline before a taper plan is suggested |
| Unit configuration | Capsule users and gram-weight users are both common; forcing one unit creates friction at the worst moment | LOW | One-time setup; stored locally; affects all entry and display throughout the app |
| Data stays on device | Privacy-sensitive users will not use a tracker that phones home; this is table stakes for this specific domain | HIGH | IndexedDB via Dexie.js is the standard pattern for local-first PWAs; localStorage is too limited (5MB cap, synchronous, no querying) |
| Entry confirmation feedback | Users need to know the log was saved; silent saves cause double-logging | LOW | Brief visual confirmation (toast or animation) after each entry |
| Editable / correctable entries | Mistakes happen; inability to correct data is a dealbreaker | LOW | Edit and delete support on all log entries |

### Differentiators (Competitive Advantage)

Features that set this app apart from generic habit trackers and from abstinence-focused recovery apps, aligned with the core value: "non-judgmental logbook that turns raw logs into visible momentum."

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Craving log as first-class feature | Most apps conflate "using" with "wanting to use"; tracking resisted urges is a core ACT/CBT technique that generic habit apps omit entirely | MEDIUM | Separate entry flow from dose log; one-tap with optional intensity rating; shown in progress views as "urges resisted" alongside doses |
| Permanent milestones (not streaks) | Streak counters are documented relapse drivers — broken streaks cause shame spirals and app abandonment; permanent achievements cannot be lost | LOW | Milestones based on cumulative facts: "first week logged," "total reduction of 10g/day," "50 urges logged and resisted" — these are always true |
| Auto-suggested 10% weekly taper | Clinical consensus is 10% per week; most apps require the user to calculate their own reduction schedule; surfacing this as a default removes a barrier | MEDIUM | Calculate from baseline average; show as a soft suggestion, not a mandate; allow user to accept, adjust, or ignore |
| Soft goals (non-binary targets) | Binary pass/fail goals (logged to abstinence apps) cause abandonment when users miss; soft goals frame reduction as directional, not pass/fail | LOW | Three goal types: reduce total amount, reduce number of doses per day, push first dose later — progress is shown as direction, not compliance |
| Mood tags on dose entries | Correlating mood with usage patterns surfaces insights users cannot see manually | LOW | One-tap only (rough / okay / good) on dose and craving entries; correlation visible in weekly view; mandatory tagging kills compliance so it must remain optional |
| Dose delay trend visualization | "Time since last dose" is a leading indicator of progress; showing the trend (first dose getting later each week) makes invisible progress visible | MEDIUM | Track first-dose time each day; plot trend over weeks; this is specific to taper context and not found in generic habit apps |
| Craving resistance rate | Percentage of urges that were not acted on is a clinically meaningful metric; showing this as a positive stat reframes the experience | LOW | Computed automatically from craving logs vs dose logs |
| Baseline week flow | Requiring a data-free observation period before suggesting targets is unusual but evidence-based; it prevents unrealistic goals set from wishful thinking | MEDIUM | "Observation mode" UI for first 7 days; no target displayed; app says "learning your pattern"; transitions to plan setup after baseline |
| Gentle insight cards | Contextual encouragement based on actual data (e.g., "Your first dose was 47 minutes later than last week") is more motivating than generic affirmations | MEDIUM | Card-based display on Today and Progress screens; generated from patterns in local data; never alarming, never punishing |

### Anti-Features (Things to Deliberately NOT Build)

Features that seem helpful or are commonly requested but would undermine the core design principles or create harmful dynamics.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Streak counters | Familiar from Duolingo, Habitica, and most habit apps; feels motivating | Broken streaks trigger shame spirals — documented as the #1 cause of recovery app abandonment; a single missed log destroys the counter and users often stop logging rather than see it at zero | Permanent milestones tied to cumulative facts that cannot be reverted |
| Cloud sync / backup | Users want data on multiple devices | Directly contradicts the privacy-first, local-only philosophy; any server connection creates a potential data leak of sensitive substance use information | Local export (JSON file download) as a manual, opt-in alternative — Phase 2 |
| Push notifications / reminders | Users want dose reminders | For kratom specifically, a dose reminder is a use trigger; the app's goal is reduction, not scheduled dosing; "time to take your dose" notifications are counterproductive | Passive nudges on the Today screen only; no OS-level push |
| Social features / sharing | "Share your progress" feels encouraging | Kratom use carries legal and social stigma; any sharing mechanism risks exposure; privacy is the entire premise of the product | None — sharing is explicitly out of scope forever |
| Abstinence framing / sobriety counter | Many recovery apps count "days clean"; familiar pattern | Kratom tapering is a gradual reduction, not a zero-date; a sobriety counter sets up binary pass/fail framing and punishes any use, even a successful tapered dose | Progress framing: "down X grams/day from baseline" — reduction is success |
| Mandatory fields / forced completeness | Completeness feels like better data | Every required field that isn't "amount" is a barrier to logging; users skip logging when it feels like too much work | All fields beyond amount are optional; mood and notes are always voluntary |
| Withdrawal symptom tracking (v1) | Clinically relevant; withdrawal is real | High complexity to do well; requires a symptom library, severity scales, and possibly medical disclaimers; would bloat MVP scope | Deferred to Phase 2 when baseline tracking patterns are validated |
| AI-generated insights | Feels premium and modern | Local-only constraint means no API calls; on-device LLM inference is not practical in a Next.js PWA today; rule-based insights from local data are sufficient and more privacy-respecting | Rule-based insight cards computed from local data patterns |
| Medication reminders | Some users combine kratom tapering with supplements | Scope creep into a different product category; the app is a tracker, not a medication manager | Out of scope; users can use OS calendar/reminders for supplements |

---

## Feature Dependencies

```
Unit Configuration
    └──required by──> Dose Log Entry (must know unit before first log)
                          └──required by──> Today Screen (needs log data)
                          └──required by──> Weekly Chart (needs log data)
                          └──required by──> Baseline Calculation
                                                └──required by──> Taper Plan Suggestion
                                                └──required by──> Soft Goals

Craving Log Entry (independent of dose log, same session store)
    └──enhances──> Craving Resistance Rate (computed from craving vs dose counts)
    └──enhances──> Weekly Chart (craving overlay)

Taper Plan Suggestion
    └──enhances──> Today Screen (shows target for today)
    └──enhances──> Soft Goals display

Mood Tags
    └──enhances──> Weekly Chart (mood correlation view)
    └──enhances──> Insight Cards (mood-pattern detection)

Permanent Milestones
    └──requires──> Dose Log Entry (event-based triggers)
    └──requires──> Craving Log Entry (for craving-related milestones)

Insight Cards
    └──requires──> Weekly Chart data (needs enough history to pattern-match)
    └──requires──> at least 7 days of Dose Log data

Onboarding Flow
    └──sequences──> Unit Config → Baseline Week → Taper Plan → Soft Goals
```

### Dependency Notes

- **Unit Configuration required before Dose Log Entry:** The entry screen cannot render without knowing whether to display grams or capsules. This must be the very first screen.
- **Baseline Calculation required before Taper Plan:** Suggesting a reduction percentage is meaningless without a measured starting point. Baseline week gates plan creation.
- **Taper Plan enhances Today Screen:** The today target is derived from the plan; without a plan the today screen shows actuals only (still useful, just no target line).
- **Insight Cards require history:** Cards cannot surface meaningful patterns until at least 7 days of data exist. The UI must gracefully handle the empty state — show encouraging "still learning" copy, not empty widgets.
- **Craving and Dose logs are independent:** A user who never logs cravings still gets full value from the dose log. Craving tracking enhances but does not gate any other feature.

---

## MVP Definition

### Launch With (v1)

Minimum needed for the tracker to be genuinely useful from day one.

- [ ] Unit configuration screen (grams vs capsules, capsule weight) — gates all entry
- [ ] Dose log entry with numpad, unit display, optional mood tag — core daily action
- [ ] Craving log entry (one-tap, optional intensity) — clinically important, low complexity
- [ ] Today screen: doses logged, grams consumed, time since last dose — daily return driver
- [ ] Historical log view — trust and self-audit
- [ ] Baseline week flow — prevents unrealistic goal-setting
- [ ] Taper plan suggestion (10% from baseline) — the "what do I do next?" answer
- [ ] Soft goals: reduce amount / reduce frequency / push first dose later
- [ ] Weekly consumption bar chart — makes reduction visible
- [ ] Permanent milestones (event-triggered, cannot be lost) — positive reinforcement
- [ ] Local-only storage via IndexedDB — non-negotiable privacy requirement
- [ ] Onboarding sequence: unit config → baseline → plan → goals

### Add After Validation (v1.x)

Add once core logging and charting patterns are confirmed by real use.

- [ ] Dose delay trend chart (first-dose-time over weeks) — requires several weeks of data to be meaningful; validate that users have it before building
- [ ] Insight / nudge cards — requires pattern detection logic; ship when log history depth is sufficient
- [ ] Craving resistance rate display — low complexity but only meaningful after craving log adoption is confirmed
- [ ] Mood correlation view in weekly chart — requires mood tag adoption to have value

### Future Consideration (v2+)

Defer until core is validated.

- [ ] Withdrawal symptom tracker — high complexity, medical sensitivity; needs its own design phase
- [ ] Journal prompts / trigger identification — CBT-informed; significant UX design work
- [ ] Local export (JSON download) — privacy-safe backup; low priority until users ask
- [ ] Customizable taper schedule (not just 10%) — power user feature; defer until default serves most users

---

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Dose log entry (numpad, unit toggle) | HIGH | MEDIUM | P1 |
| Today screen | HIGH | LOW | P1 |
| Unit configuration | HIGH | LOW | P1 |
| Local IndexedDB storage | HIGH | MEDIUM | P1 |
| Onboarding / baseline week | HIGH | MEDIUM | P1 |
| Taper plan suggestion (10%) | HIGH | MEDIUM | P1 |
| Weekly consumption chart | HIGH | MEDIUM | P1 |
| Craving log entry | HIGH | LOW | P1 |
| Soft goals | MEDIUM | LOW | P1 |
| Historical log view | MEDIUM | LOW | P1 |
| Permanent milestones | MEDIUM | LOW | P1 |
| Mood tags | MEDIUM | LOW | P2 |
| Dose delay trend chart | MEDIUM | MEDIUM | P2 |
| Insight / nudge cards | MEDIUM | MEDIUM | P2 |
| Craving resistance rate | LOW | LOW | P2 |
| Mood correlation view | LOW | MEDIUM | P3 |
| Withdrawal symptom tracker | HIGH | HIGH | P3 (v2) |
| Local export (JSON) | MEDIUM | LOW | P3 (v2) |
| Journal / trigger prompts | MEDIUM | HIGH | P3 (v2) |

**Priority key:**
- P1: Must have for launch
- P2: Should have; add when core is stable
- P3: Nice to have / future phase

---

## Competitor Feature Analysis

These are the closest analogues. No direct kratom-specific taper tracker was found in research; the closest categories are medication tapering apps and recovery tracking apps.

| Feature | Medication Taper App (tapermedication.com) | I Am Sober / Sober Time | Our Approach |
|---------|--------------------------------------------|-------------------------|--------------|
| Dose entry | Log with amount, unit, time | Not applicable (sobriety counter) | Fast numpad, gram/capsule toggle, < 10 seconds |
| Taper schedule | Enter doctor-prescribed schedule; does not generate one | Not applicable | Auto-suggest 10% weekly from measured baseline |
| Craving tracking | Not found | Track urges as binary events | First-class feature with optional intensity; shown as positive stat |
| Streak / counter | Not applicable | Central sobriety counter in days/hours | Explicitly avoided; permanent milestones only |
| Progress chart | 7-day, 30-day, all-time views | Calendar of clean days | Weekly consumption bars with target line overlay |
| Social features | None | Community sharing, peer support | None — privacy is the whole point |
| Cloud sync | Device-local with encrypted backup option | Cloud account required | Device-only, no accounts, no sync |
| Milestones | Not found | Badge system tied to streak length | Cumulative fact-based milestones that cannot be lost |
| Mood tracking | Mood, side effects, withdrawal symptoms daily check-in | Not found | Optional one-tap mood on dose and craving entries only |
| Framing | Medical/clinical | Abstinence and sobriety | Harm reduction: reduction is progress; setbacks are data |

---

## Sources

- [Medication Taper App — tapermedication.com](https://tapermedication.com/) — Feature analysis of closest direct analogue
- [Taper App on App Store](https://apps.apple.com/us/app/taper-medication-tapering-app/id6743771314) — Additional medication tapering UX reference
- [Designing A Streak System: UX and Psychology — Smashing Magazine (Feb 2026)](https://www.smashingmagazine.com/2026/02/designing-streak-system-ux-psychology/) — Streak anti-pattern evidence
- [Hot Streak Game Design Without Shame — UX Magazine](https://uxmag.com/articles/the-psychology-of-hot-streak-game-design-how-to-keep-players-coming-back-every-day-without-shame) — Streak shame mechanics
- [Designing Streaks for Long-Term User Growth — Nuance Behavior](https://www.nuancebehavior.com/article/designing-streaks-for-long-term-user-growth) — When streaks help vs harm
- [Best Apps for Addiction Recovery 2025 — Choosing Therapy](https://www.choosingtherapy.com/addiction-recovery-apps/) — Recovery app feature landscape
- [Most Popular Sober Apps — Affect](https://www.affect.com/most-popular-sober-apps/) — Craving toolkit patterns
- [Tapering Off Kratom — Recovery Village Ridgefield](https://www.ridgefieldrecovery.com/drugs/kratom/tapering-off-kratom/) — Clinical tapering guidance
- [How to Taper Off Kratom — NRAES 6-Week Method](https://www.nraes.org/how-to-taper-off-kratom-safely/) — 10% weekly reduction as standard
- [Kratom Tapering Tips — KratomQuitters.com](https://kratomquitters.com/tapering) — Community harm reduction patterns
- [Offline-First Frontend Apps 2025: IndexedDB and SQLite — LogRocket](https://blog.logrocket.com/offline-first-frontend-apps-2025-indexeddb-sqlite/) — Local storage technology guidance
- [Dexie.js Official Site](https://dexie.org/) — IndexedDB wrapper for local-first apps
- [SMART Recovery Urge Log Worksheet](https://smartrecovery.org/coping-with-urges) — Evidence base for craving tracking as a first-class feature
- [Craving-Manager App RCT — PMC / NIH](https://pmc.ncbi.nlm.nih.gov/articles/PMC10226427/) — Clinical evidence for craving tracking apps
- [Top 10 Habit Tracker Apps 2026 — Reclaim.ai](https://reclaim.ai/blog/habit-tracker-apps) — Habit tracker table-stakes feature landscape
- [Habit Tracker Comparison 2026 — Cohorty](https://blog.cohorty.app/habit-tracker-comparison/) — Cross-app feature comparison

---

*Feature research for: private kratom reduction tracker (Taper)*
*Researched: 2026-03-09*
