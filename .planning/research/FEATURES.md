# Feature Research

**Domain:** Substance reduction / habit tracker — private, local-first kratom taper app
**Researched:** 2026-03-10 (updated for v1.1 refactor)
**Confidence:** HIGH (UX patterns verified against NNGroup, Material Design 3, LogRocket); MEDIUM (taper visualization — no dominant app-specific pattern found)

---

## v1.1 Refactor Focus

This document supersedes the v1.0 feature list for the refactor milestone. The question driving this research: **how do the five target UX patterns actually work?** Each pattern is characterized by expected behavior, complexity, and known pitfalls.

---

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist in any modern mobile health tracking app. Missing these makes the product feel unfinished.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Slide-up sheet for data entry | iOS/Android native patterns have trained users to expect contextual data entry via bottom drawer, not modal popups or new pages | MEDIUM | Must support: drag handle, swipe-down dismiss, backdrop tap dismiss (with care — see pitfalls), visible close button, quick snap animation; device keyboard must push sheet content up, not overlap it |
| Device keyboard for numeric input | Custom numpads are unfamiliar and add maintenance burden; native keyboard is faster and trusted | LOW | Remove custom numpad entirely; use `inputmode="decimal"` on the amount field; default to the last used value as placeholder |
| Swipe-to-reveal actions on list items | iOS Mail / Apple Health have set the expectation; users discover edit/delete via left swipe | MEDIUM | Left-swipe reveals "Edit" and "Delete" actions as colored buttons; no hover states on mobile; requires touch gesture library or CSS `touch-action` handling |
| Editable entries without full page nav | Users expect to tap an entry and fix it without leaving context | MEDIUM | Either inline editing (tap field, edit in place, auto-save on blur) or a swipe-to-reveal "Edit" action opening the same bottom drawer used for creation — reuse drawer component |
| Icons-only nav readability | Users expect icons to be self-evident; 3–5 destinations maximum | LOW | See differentiators section for the trade-off; icons-only is a deliberate choice here, not a default expectation |
| Tap-to-toggle unit display | Users expect today's total to switch between grams and capsules without leaving the screen | LOW | Toggle state is session-local or persisted preference; no reload, no navigation |

### Differentiators (Competitive Advantage)

Features that distinguish this app within its narrow domain. Aligned with "non-judgmental logbook, visible momentum."

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Mood gradient slider on dose entry | Color-coded 0–1 slider (red→yellow→green) gives faster, more honest mood input than text labels or emoji grids; correlates feeling state with dose data without mandatory friction | MEDIUM | Implemented as a styled HTML range input with CSS `linear-gradient(to right, #ef4444, #eab308, #22c55e)` background; thumb size min 44px; value normalized 0.0–1.0; stored as float; optional — pre-set to neutral (0.5) and omittable |
| Intensity slider on craving entry | Same gradient pattern as mood slider; distinguishes a mild background urge from an overwhelming craving; more nuanced than one-tap binary | MEDIUM | Reuse the same slider component as mood; different label ("How strong?"); same 0–1 range; also optional |
| Taper plan as first-class visualization | Actual-vs-plan line chart with future projection makes the taper "real" as a commitment device; no comparable app surfaces this as a primary view | HIGH | Two lines: (1) actual daily dose (solid, teal), (2) plan line (dashed, dimmed); plan extends into future as projection; "days until done" is derived from where plan line intersects zero or target floor; annotation on chart when actual dips below plan ("ahead of pace") |
| Icons-only nav (intentional) | Removes visual noise in a calm, minimal interface; 4 destinations with distinctive icons are learnable within 2–3 sessions | LOW | Trade-off: UX consensus says icons-only reduces discoverability on first use; mitigation: use a brief tooltip or label on first launch only (one-time onboarding hint); active state uses filled icon + teal tint, inactive uses outline icon + muted gray |
| Taper plan upfront (no baseline gate) | Eliminating the baseline week gate removes a week-long barrier to getting started; users can set their plan immediately and adjust later from real data | MEDIUM | Replace baseline gate with: "What's your current dose?" as a single numeric input during onboarding; insights suggest adjustments after 7 days of actual logs; removes the "observation mode" UI entirely |
| Today entries list with shared component | Seeing today's logs inline below the summary reinforces "I'm on track" without navigating to History; shared with History view avoids duplicate maintenance | MEDIUM | One `EntryList` component; on Today page it shows today's entries; on History page it shows entries for the selected calendar day; edit/delete actions identical in both contexts |

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Backdrop-tap to auto-dismiss data entry sheet | Familiar pattern; feels "natural" | User loses in-progress entry data (amount typed, slider position) if they accidentally tap outside the sheet while looking away; confirmed by NNGroup and LogRocket as a data-loss trap for form-entry sheets | Always require explicit dismiss: swipe down OR visible close/cancel button; show confirmation if data has been entered |
| Multiple snap points on entry sheet | Feels flexible; apps like Maps use multi-snap | For a simple data entry form (one number + one slider + one button), multiple heights add complexity without benefit; users do not need to "resize" the entry sheet | Single snap point: full-height enough to show all fields above keyboard; keep it simple |
| Custom numpad (retained from v1.0) | Designed for "fast entry" | Unfamiliar to new users; breaks copy/paste; does not benefit from OS accessibility features; adds ~300 lines of custom code to maintain | `<input inputmode="decimal">` with device keyboard; equally fast, zero maintenance overhead |
| Streak counters / sobriety counter | Universal habit-app pattern | Documented #1 driver of recovery app abandonment when streaks break; shame mechanism; explicitly anti-goal | Progress framing: "down X grams from start" — reduction is always net-positive |
| Mandatory mood/intensity logging | "Better data" | Every required field beyond amount is a logging barrier; users skip entries or abandon the app | All mood and intensity fields optional; pre-positioned to neutral; no empty-state error |
| Modal sheet stacking (sheet over sheet) | Seems logical for edit-within-entry | Destroys navigation clarity; users cannot tell what "back" does; NNGroup explicitly warns against this | One sheet at a time; edit actions open the same sheet from scratch with existing values pre-filled |
| Milestones / achievements | Positive reinforcement requested | Binary win/loss framing; gamification in a reduction context sends mixed signals about the goal; removed in v1.1 | Insight cards with factual progress ("your first dose is 1 hour later than 2 weeks ago") provide positive feedback without game mechanics |

---

## UX Pattern Detail

### 1. Bottom Drawer (Slide-Up Sheet)

**Expected behavior:**
- Sheet slides up from bottom with a spring animation (150–250ms, ease-out)
- Drag handle bar centered at top of sheet (visual affordance)
- Swipe-down gesture dismisses; must travel >30% of sheet height or exceed velocity threshold
- Visible close/cancel button required (accessibility + safety for form data)
- Backdrop dims background but does NOT dismiss on tap when data has been entered
- Sheet adjusts upward when device keyboard appears (keyboard avoidance); inputs stay visible
- Single snap point is sufficient for the dose/craving entry form

**Implementation path (web/Next.js):**
- `react-modal-sheet` v5+ has built-in `avoidKeyboard` prop using `env(keyboard-inset-height)` from Virtual Keyboard API with Visual Viewport API fallback — HIGH confidence this handles iOS Safari correctly
- Alternative: `vaul` (shadcn-recommended drawer) is simpler but keyboard avoidance requires manual implementation
- Avoid building from scratch; keyboard avoidance on mobile web is notoriously finicky

**Complexity: MEDIUM** — Not the logic, but the keyboard avoidance edge cases on iOS Safari.

**Dependency:** Requires device keyboard (removal of custom numpad first).

---

### 2. Mood/Intensity Gradient Slider

**Expected behavior:**
- Horizontal track with gradient fill: red (#ef4444) → yellow (#eab308) → green (#22c55e)
- Draggable thumb; minimum 44×44px touch target
- Value is normalized 0.0 (red/bad) to 1.0 (green/good)
- Pre-positioned at 0.5 (neutral) by default
- No numeric value shown to user — color is the language
- Optional: user can skip without interacting (value is `null`, not 0.5)
- Label above: "How are you feeling?" (dose) or "How strong is this urge?" (craving)

**Implementation path:**
- Native `<input type="range">` with CSS `appearance: none` and `background: linear-gradient(to right, #ef4444, #eab308, #22c55e)` on the track
- Thumb styled via `::-webkit-slider-thumb` / `::-moz-range-thumb`
- One reusable `GradientSlider` component shared between dose and craving entry drawers
- The "skip" state: track whether user has interacted at all; if no interaction, store `null` rather than the default 0.5

**Complexity: LOW** — CSS gradient on a range input is well-understood; the "optional/null" state logic is the only subtle part.

**Dependency:** Lives inside the bottom drawer component; requires drawer first.

---

### 3. Taper Plan Timeline Visualization

**Expected behavior:**
- Line chart with two series: actual daily dose (solid teal line) and plan line (dashed gray/dimmed)
- X axis: dates; past dates have actual data, future dates show plan projection only
- Plan line extends from today into the future based on the configured reduction rate
- "Days until done" annotation derived from where plan line reaches target floor
- If actual line is below plan line: show subtle "ahead of pace" annotation
- If actual line is above plan line: no punishment, no color change — just factual gap
- Chart scrolls horizontally if the taper is long (6+ months)

**Implementation path:**
- Recharts (already in v1.0 stack) supports dual `<Line>` series with `strokeDasharray` for the plan line
- Plan line data points are computed at render time from `startDose`, `reductionRate`, and `startDate` — no additional storage needed
- `referenceArea` or `referenceLine` for "today" marker (vertical dashed line separating past actuals from future projection)
- Tooltip on hover/tap shows: date, actual dose (if past), planned dose

**Complexity: HIGH** — Not the chart itself, but the data model: need to compute plan-line values on the fly, handle gaps in actual data gracefully, and decide what "done" means (zero vs a maintenance floor). Also requires the taper plan data model to exist first.

**Dependency:** Requires taper plan data model (startDose, reductionRate, startDate, targetFloor) to be defined and stored before this visualization can be built.

---

### 4. Icons-Only Bottom Navigation

**Expected behavior (as designed, not default UX consensus):**
- 4 destinations maximum (Today, History, Progress, Settings)
- Active state: filled icon + teal color
- Inactive state: outline icon + muted gray (never remove distinction)
- Icons must be sufficiently distinct from each other and from unrelated app icons
- Touch target minimum 44×44px per destination, 48px recommended
- On first launch: show text labels for one session only (tooltip or brief label fade-in), then icons only
- Accessibility: `aria-label` on each nav item with destination name; screen readers still read the label

**Trade-off acknowledged:** NNGroup, Material Design 3, and Smashing Magazine all recommend pairing icons with persistent text labels. The decision to use icons-only here is a deliberate aesthetic choice for a calm, minimal interface. The mitigation (first-session labels) does not fully resolve the discoverability gap — this is an accepted trade-off.

**Complexity: LOW** — The component itself is trivial. The icon selection is the real work: icons must communicate Home/Today, Calendar/History, Chart/Progress, and Settings without ambiguity.

**Icon recommendations:**
- Today: `home` (outline/filled) — universally understood
- History: `calendar` (outline/filled) — standard for date-based logs
- Progress: `chart-line` or `trending-up` — charts = progress
- Settings: `sliders` or `gear` — universal

**Dependency:** Independent; can be implemented in any phase.

---

### 5. Inline-Editable Entry Lists

**Expected behavior:**
- Entries displayed as a flat list below the calendar (History) or below the summary cards (Today)
- Primary action: tap entry row → opens the bottom drawer pre-filled with that entry's values (edit mode)
- Secondary action: left-swipe → reveals "Delete" action (red button, confirmation required)
- No inline text-field editing (i.e., not click-the-text-to-edit-in-place): the drawer pattern is consistent and expected in a mobile PWA
- Editing is the same drawer component as creation, with existing values pre-filled
- Shared `EntryList` component renders identically in both Today and History contexts

**Implementation path:**
- `@use-gesture/react` for swipe-to-reveal gesture detection; or CSS `transform: translateX` on touch events
- Edit action: call the same drawer open handler used for new entries, passing existing entry data as initial state
- Delete action: confirm dialog (brief, non-punishing: "Remove this entry?") before deletion
- Auto-save on drawer close (not a separate "Save" button inside the drawer) — reduces taps

**Complexity: MEDIUM** — The swipe-to-reveal gesture on a scrollable list requires careful handling of scroll vs swipe direction disambiguation.

**Dependency:** Requires bottom drawer component. Shared component requires both Today and History pages to be refactored to use it consistently.

---

## Feature Dependencies

```
Taper Plan Data Model (startDose, reductionRate, startDate)
    └──required by──> Taper Plan Visualization (actual vs plan chart)
    └──required by──> "Days Until Done" on Today page
    └──enables──> Upfront onboarding (no baseline gate)

Bottom Drawer Component
    └──required by──> Dose Entry (amount + mood slider)
    └──required by──> Craving Entry (intensity slider)
    └──required by──> Entry Edit (pre-filled drawer for existing entries)

GradientSlider Component
    └──required by──> Dose Entry drawer (mood)
    └──required by──> Craving Entry drawer (intensity)
    └──lives inside──> Bottom Drawer Component

EntryList Component (shared)
    └──used by──> Today Page (today's entries)
    └──used by──> History Page (selected day entries)
    └──requires──> Bottom Drawer Component (for edit action)

Device Keyboard (removal of custom numpad)
    └──prerequisite for──> Bottom Drawer Component (keyboard avoidance logic)

Icons-Only Nav
    └──independent──> (can ship any phase)

Milestones Removal
    └──independent──> (removes feature, no dependencies to break beyond UI references)

Baseline Gate Removal
    └──requires──> Taper Plan Data Model (must exist to replace the gate)
```

### Dependency Notes

- **Bottom Drawer before everything else:** The drawer is the foundation for dose entry, craving entry, and entry editing. It must be built first and tested for keyboard avoidance on iOS Safari before any form content is added.
- **Taper Plan Data Model before visualization:** The chart cannot be built without a stored plan. Plan creation UI and storage model must be complete before the Progress page visualization begins.
- **GradientSlider is low-risk:** It is a self-contained CSS component with no external dependencies. Can be built in parallel with the drawer or even before it.
- **EntryList shared component requires both contexts:** Do not build the Today version and the History version separately. Define the shared component first, then use it in both pages. Otherwise, they will diverge and create dual maintenance.
- **Icons-only nav is independent:** Nav can be refactored in any phase without blocking other work.

---

## MVP Definition

### v1.1 Launch With

Minimum needed to ship the refactor as a complete, usable replacement for v1.0.

- [ ] Bottom drawer component with keyboard avoidance (iOS Safari) — gates all entry flows
- [ ] Device keyboard dose entry (`inputmode="decimal"`) inside drawer
- [ ] GradientSlider component (mood on dose, intensity on craving) — both optional
- [ ] Taper plan data model + upfront onboarding (current dose + weekly reduction)
- [ ] Today page: summary cards + tap-toggle g/caps + "days until done" + EntryList
- [ ] History page: calendar + EntryList for selected day (shared component)
- [ ] Taper plan visualization on Progress page (actual vs plan + projection)
- [ ] Icons-only nav (4 destinations, accessible aria-labels, first-session labels)
- [ ] Remove: custom numpad, baseline gate, milestones feature, yellow color tokens

### Add After Initial v1.1 Validation

- [ ] Swipe-to-reveal delete on entry list items (post-launch; tap-to-edit sufficient for MVP)
- [ ] "Ahead of pace" annotation on taper chart (useful but not blocking)
- [ ] Horizontal scroll on long taper charts (only needed when plan > 3 months)

### Future Consideration (v2+)

- [ ] Withdrawal symptom tracker — separate product surface
- [ ] Journal / trigger prompts — CBT-informed; high design investment
- [ ] Local data export (JSON) — low priority until users request it

---

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Bottom drawer with keyboard avoidance | HIGH | MEDIUM | P1 |
| Device keyboard dose entry | HIGH | LOW | P1 |
| Taper plan data model + onboarding | HIGH | MEDIUM | P1 |
| Today page refactor (shared EntryList) | HIGH | MEDIUM | P1 |
| GradientSlider (mood + intensity) | MEDIUM | LOW | P1 |
| Taper plan visualization (actual vs plan) | HIGH | HIGH | P1 |
| History page with shared EntryList | MEDIUM | LOW | P1 |
| Icons-only nav | LOW | LOW | P1 |
| Remove custom numpad / baseline gate / milestones | HIGH (cleanup) | LOW | P1 |
| Swipe-to-reveal delete gesture | MEDIUM | MEDIUM | P2 |
| "Ahead of pace" chart annotation | LOW | LOW | P2 |
| Horizontal scroll for long taper charts | LOW | LOW | P2 |

---

## Competitor Feature Analysis

| Feature | Taper (usetaper.app) | tapermedication.com | Our v1.1 Approach |
|---------|----------------------|---------------------|-------------------|
| Data entry | Not specified | Full-page forms | Slide-up bottom drawer, device keyboard |
| Mood tracking | Symptom dashboard | Daily check-in | Optional gradient slider on each entry |
| Taper visualization | Progress charts | Not found | Dual-line chart: actual vs plan, with future projection |
| Bottom nav | Not observed | Not applicable (web) | Icons-only, 4 destinations, accessible |
| Entry editing | Not specified | Not found | Tap to open pre-filled drawer; swipe to delete |
| Plan creation | Set schedule upfront | Enter doctor's prescription | Single upfront form: current dose + weekly % reduction |

---

## Sources

- [Bottom Sheets: Definition and UX Guidelines — NNGroup](https://www.nngroup.com/articles/bottom-sheet/) — Modal vs non-modal, dismiss behaviors, accessibility
- [Bottom Sheets for Optimized UX — LogRocket](https://blog.logrocket.com/ux-design/bottom-sheets-optimized-ux/) — Backdrop tap risk, snap point guidance, animation recommendations
- [react-modal-sheet — GitHub (Temzasse)](https://github.com/Temzasse/react-modal-sheet) — Web bottom sheet with built-in keyboard avoidance (`avoidKeyboard` prop, Virtual Keyboard API)
- [Navigation Bar Guidelines — Material Design 3](https://m3.material.io/components/navigation-bar/guidelines) — Labels always required per MD3; icons-only not recommended
- [Golden Rules of Bottom Navigation — Smashing Magazine](https://www.smashingmagazine.com/2016/11/the-golden-rules-of-mobile-navigation-design/) — 3–5 destinations, text label guidance
- [Contextual Swipe — NNGroup](https://www.nngroup.com/articles/contextual-swipe/) — Swipe-to-reveal patterns, discoverability, accessibility alternatives
- [Designing Swipe-to-Delete — LogRocket](https://blog.logrocket.com/ux-design/accessible-swipe-contextual-action-triggers/) — Gesture sensitivity, fallback button requirements
- [Taper App (usetaper.app)](https://usetaper.app/) — Closest direct competitor; visualizes progress via charts and symptom dashboard
- [Designing a Medication Timeline — PMC/NIH](https://pmc.ncbi.nlm.nih.gov/articles/PMC7647176/) — Evidence-based principles for medication history visualization
- [Color Viewer Slider Example — W3C WAI ARIA](https://www.w3.org/WAI/ARIA/apg/patterns/slider/examples/slider-color-viewer/) — Accessible range slider pattern with gradient
- [Mobile Navigation Patterns 2026 — designstudiouiux.com](https://www.designstudiouiux.com/blog/mobile-navigation-ux/) — Current mobile nav best practices

---

*Feature research for: private kratom reduction tracker (Taper) — v1.1 refactor*
*Researched: 2026-03-10*
