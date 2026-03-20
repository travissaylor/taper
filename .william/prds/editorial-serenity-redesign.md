<prd>
# PRD: Editorial Serenity Redesign

## Introduction

Redesign the Taper app (currently a utility-style kratom taper tracker) into "Serenity" — a calming, editorial-quality wellness journal experience. The redesign replaces the current 4-tab navigation (Today, History, Progress, Settings) with a new 4-tab structure (Log, Plan, History, Settings), implements the "Editorial Serenity" design system (Manrope/Inter typography, tonal layering, aura gradients, no-border philosophy), and reorganizes features to match the new Stitch designs exactly. Features not present in the designs (craving logging, mood tracking, AI insights) are out of scope and will be removed.

**Stitch Project Reference:** `projects/14959819780974782443`

## Goals

- Replace the current UI with the Editorial Serenity design system across all screens
- Implement the new 4-tab navigation: Log, Plan, History, Settings
- Move dose logging inline on the Log screen (replacing the drawer-based flow)
- Merge progress/analytics content into the new Plan Overview screen
- Redesign the calendar/history view with the new editorial layout
- Redesign the settings screen with bento-grid layout and new features (notifications, export)
- Remove features not present in the new designs (craving logging, mood tracking, AI insights)
- Maintain all existing data integrity — doses and taper plans must continue to work

## User Stories

Stories are executed sequentially in the order listed. Each story builds on the previous.

### US-001: Implement Editorial Serenity Design Tokens and Foundations

**Description:** As a developer, I need the design system foundations in place so that all subsequent screen work uses consistent tokens, fonts, and component primitives.

**Acceptance Criteria:**

- [ ] Replace the current Tailwind v4 theme in `globals.css` (via `@theme inline` block and CSS custom properties) with the full Editorial Serenity color palette. All named colors from the design spec must be defined as CSS custom properties and mapped in the `@theme inline` block: `primary` #356856, `primary-dim` #295c4a, `surface-container` #efeee7, `background` #fbf9f4, `on-background` #31332e, `on-surface` #31332e, `on-surface-variant` #5e6059, `surface-container-lowest` #ffffff, `surface-container-low` #f5f4ed, `surface-container-high` #e9e8e1, `surface-container-highest` #e3e3db, `surface-variant` #e3e3db, `primary-container` #b8eed7, `secondary` #356767, `secondary-container` #b8ecec, `tertiary` #49645e, `tertiary-container` #dffdf4, `outline` #7a7b75, `outline-variant` #b2b2ab, `on-primary` #e5fff2, `on-primary-container` #275b49, `error` #a83836, and all remaining colors from the spec
- [ ] Remove old taper color palette (taper-primary-*, taper-neutral-*, taper-rose-*)
- [ ] Replace Geist and Geist Mono font loading in `layout.tsx` with Manrope (weights 400, 500, 600, 700, 800) and Inter (weights 400, 500, 600) via `next/font/google`. Remove `--font-geist-sans` and `--font-geist-mono` CSS variables. Set new variables: `--font-headline` (Manrope), `--font-body` (Inter), `--font-label` (Inter)
- [ ] Map font families in `@theme inline`: `headline` → Manrope, `body` → Inter, `label` → Inter
- [ ] Global CSS includes the `aura-gradient` class: `radial-gradient(circle at top left, #b8eed7 0%, #fbf9f4 70%)`
- [ ] Border radius tokens set in `@theme inline`: `DEFAULT` 0.25rem, `lg` 0.5rem, `xl` 0.75rem, `full` 9999px
- [ ] Ambient shadow utility defined: `shadow-ambient` → `0 8px 32px rgba(49,51,46,0.04)`
- [ ] Ghost border utility for input focus states: `outline-variant` at 20% opacity (e.g., `shadow-[0_0_0_2px_rgba(178,178,171,0.2)]`)
- [ ] Base `body` styles set: `bg-background text-on-background font-body`
- [ ] Existing custom animations (`fade-up`, `slide-up`, `scale-in`, stagger utilities) preserved
- [ ] Typecheck and lint pass

---

### US-002: Build Shared Top App Bar Component

**Description:** As a user, I want a consistent top navigation bar across all screens showing the Serenity brand and quick actions.

**Acceptance Criteria:**

- [ ] New `TopAppBar` component created in `src/components/`
- [ ] Fixed/sticky top positioning with `bg-background` background
- [ ] Left side: Lucide `Flower2` icon (closest to Material Symbols "spa") in `text-primary` + "Serenity" text in Manrope bold 2xl, colored `primary`
- [ ] Right side: Lucide `Calendar` icon button with hover state (`bg-surface-container` on hover, rounded-full)
- [ ] Subtle bottom separator using a `surface-container-low` div at 50% opacity (h-px), not a CSS border
- [ ] Component accepts an optional `rightActions` prop (ReactNode) for screen-specific actions (e.g., search icon on History page)
- [ ] Typecheck passes

---

### US-003: Build Shared Bottom Navigation Bar and Update Routes

**Description:** As a user, I want a bottom tab bar to navigate between Log, Plan, History, and Settings screens.

**Acceptance Criteria:**

- [ ] New `BottomNavBar` component replaces old `TabBar` component
- [ ] 4 tabs with Lucide icons: Log (`PenLine`), Plan (`TrendingDown`), History (`Clock`), Settings (`Settings`)
- [ ] Active tab has `bg-primary-container` pill background with `text-on-surface` color
- [ ] Inactive tabs use `text-on-surface-variant` with hover → `text-primary`
- [ ] Tab labels: Inter 11px, font-medium, uppercase, tracking-wide
- [ ] Frosted glass background: `bg-white/80 backdrop-blur-xl`
- [ ] Top separator: `outline-variant` at 20% opacity (not a CSS border)
- [ ] Rounded top corners: `rounded-t-[2rem]`
- [ ] `pb-8` bottom padding for safe area on mobile
- [ ] Press animation: `active:scale-95` on tap
- [ ] Navigation routes: Log → `/`, Plan → `/plan`, History → `/history`, Settings → `/settings`
- [ ] Create `/plan` route directory (`src/app/plan/page.tsx`) with placeholder content
- [ ] Old `/progress` route directory removed. If a user bookmarked `/progress`, consider a redirect (optional).
- [ ] Old `TabBar` component file deleted
- [ ] Root `layout.tsx` updated to render `TopAppBar` and `BottomNavBar` instead of old `TabBar`
- [ ] Typecheck passes

---

### US-004: Build Daily Logger (Log) Screen

**Description:** As a user, I want to log my doses directly on the main screen with an inline form, see my daily totals, and review today's timeline — so I can track my intake without navigating away.

**Acceptance Criteria:**

- [ ] Replaces the contents of `src/app/page.tsx`
- [ ] Screen uses the `aura-gradient` background class
- [ ] `pt-24 pb-32 px-6` padding to account for fixed top/bottom bars
- [ ] **Editorial hero section** at top: `"Today's Reflection"` label in Inter, uppercase, tracking-widest, 10px, `text-on-surface-variant`. Below it: dynamic headline in Manrope 5xl extrabold, `tracking-[-0.02em]`, `text-on-background` (e.g., "Gentle Progress." — can be static for now)
- [ ] **Daily Total card**: `bg-surface-container-lowest`, `rounded-[2rem]`, `p-8`, min-h-[180px]. Top-left: "DAILY TOTAL" label (Inter xs uppercase tracking-wider, `text-on-surface-variant`). Top-right: icon in `primary-container/30` circle. Bottom: daily total in Manrope 6xl extrabold, unit label in Inter xl `text-on-surface-variant`, dose count below in sm text.
- [ ] **Plan Adherence card**: `bg-surface-container`, `rounded-[2rem]`, `p-8`. Shows adherence percentage in Manrope 3xl bold. Daily limit shown as "Limit: X.Xg" in sm text. Progress bar: `h-4 rounded-full`, `bg-surface-container-highest` track, `bg-secondary` fill proportional to adherence. Info text below: "You have X.Xg remaining for today." with Lucide `Info` icon.
  - [ ] **No-plan state**: If no taper plan is configured (`taperStartGrams === null`), this card instead shows "No plan configured." with a "Set Up Your Plan" button that opens the TaperSetupScreen.
- [ ] **New Entry section**: `bg-surface-container-lowest`, `rounded-[2.5rem]`, `p-8`, ambient shadow
  - [ ] "New Entry" heading centered in Manrope 2xl bold
  - [ ] **Unit toggle**: shared `UnitToggle` component (extracted for reuse in Settings). `bg-surface-container-low` pill, `p-1.5 rounded-full`. Active segment: `bg-surface-container-lowest text-primary font-semibold shadow-sm`. Inactive: `text-on-surface-variant hover:text-on-surface`.
  - [ ] **Amount input**: `type="number"`, `step="0.1"`, `bg-surface-container-highest`, `rounded-[2rem]`, `py-8`, centered text, Manrope 5xl extrabold, `text-primary`, `placeholder="0.0"`. On focus: transitions to `bg-surface-container-lowest` with ghost border. Unit suffix ("g" or "caps") positioned absolute right.
  - [ ] **Quick-log chips**: Row of pill buttons (0.5g, 1.0g, 2.0g — values adjust when unit is capsules). `bg-surface-variant text-on-surface rounded-full px-6 py-3`. Tapping a chip fills the amount input (does NOT auto-submit). `hover:bg-surface-container-high active:scale-95`.
  - [ ] **"Record Dose" button**: full-width, `bg-primary text-on-primary`, `rounded-2xl`, `py-5`, font-bold text-lg, `shadow-[0_12px_24px_rgba(53,104,86,0.15)]`, `hover:bg-primary-dim active:scale-[0.98]`.
  - [ ] On submit: validates amount > 0, writes dose to Dexie with current timestamp (always "now" — no date picker), clears input, shows brief success toast. Timeline updates reactively.
- [ ] **Timeline section**: "Timeline" in Manrope xl bold, `mb-6 px-2`. List of today's doses in reverse chronological order.
  - [ ] Each dose card: `bg-surface-container-low`, `rounded-3xl`, `p-6`, flex row. Left: icon in `w-12 h-12 rounded-2xl bg-white` container. Right: dose label + time. Far right: amount in Manrope xl bold `text-primary`.
  - [ ] **Time-of-day labels**: derived from timestamp hour. Before 12:00 → "Morning Dose" (Lucide `Sun`). 12:00–16:59 → "Afternoon Dose" (Lucide `Clock`). 17:00+ → "Evening Dose" (Lucide `Moon`).
  - [ ] Time displayed as HH:MM AM/PM in Inter xs uppercase tracking-wider `text-on-surface-variant`.
  - [ ] Cards have `hover:bg-surface-container-highest transition-colors`.
- [ ] The old `DoseDrawer`, `CravingDrawer`, and `SummaryCard` components are no longer imported or rendered on this page
- [ ] Typecheck passes

---

### US-005: Build Plan Overview Screen

**Description:** As a user, I want to see my taper plan progress, daily target, reduction rate, and strategy details on a dedicated Plan screen — so I understand where I am in my journey.

**Acceptance Criteria:**

- [ ] Route: `/plan` (file: `src/app/plan/page.tsx`, replacing placeholder from US-003)
- [ ] `aura-gradient` background. Decorative blur orbs: fixed-position divs with `bg-primary-container/20 rounded-full blur-[100px]` (top-right) and `bg-secondary-container/20 rounded-full blur-[120px]` (bottom-left), `pointer-events-none`.
- [ ] **No-plan state**: If no taper plan is configured, show a centered editorial layout with a headline like "Begin Your Journey." and a "Create Your Taper Plan" button that opens the TaperSetupScreen. No charts or stats rendered.
- [ ] **Hero section** (when plan exists): Manrope 3.5rem bold, `tracking-[-0.02em]`. Dynamic headline: "The Final {N} Days." where N = `daysRemaining()` from `taperCalc.ts`, with the number in `text-primary`. If plan is complete (0 days remaining), show "Journey Complete." Subtitle paragraph in Inter lg, `text-on-surface-variant`, `max-w-md`, describing current status (e.g., "Your body is adapting beautifully to the current X.Xg daily target.").
- [ ] **Progress Timeline card**: `bg-surface-container-lowest`, `rounded-xl`, `p-8`, ambient shadow.
  - [ ] Header: "Target Achievement" label (Inter xs uppercase) + "Progress Timeline" (Manrope 2xl bold).
  - [ ] **Status badge**: pill shape, `rounded-full px-4 py-1 text-xs font-semibold`. Logic based on 7-day average vs daily target: ON TRACK (`bg-primary-container text-on-primary-container`, avg <= target * 1.1), NEEDS ATTENTION (`bg-secondary-container text-on-secondary-container`, avg <= target * 1.3), OFF TRACK (`bg-error-container text-on-error-container`, avg > target * 1.3), NO DATA (`bg-surface-container text-on-surface-variant`, fewer than 3 days of data).
  - [ ] **Bar chart**: 7 bars (last 7 days, Mon–Today). Uses Recharts `BarChart` with custom styling: no grid lines, no axes, rounded bar tops (`radius={[8, 8, 0, 0]}`). Most recent day bar uses `fill: primary`, older bars use `fill: surface-container` with decreasing opacity.
  - [ ] Day labels below chart: Inter 10px uppercase tracking-widest `text-on-surface-variant`.
- [ ] **Current Daily Target card**: `bg-primary text-on-primary`, `rounded-xl`, `p-6`, ambient shadow. Target amount in Manrope 5xl extrabold. Below: reduction delta text with Lucide `TrendingDown` icon (e.g., "-0.25g reduction from yesterday").
- [ ] **Reduction Rate card**: `bg-surface-container-low`, `rounded-xl`, `p-6`. Lucide `Gauge` icon in `text-primary`. Rate shown as Manrope 2xl bold (e.g., "1.75g / week"). Progress bar: `h-1.5 rounded-full bg-surface-container-highest` track, `bg-secondary` fill. Pace label below in 11px `text-on-surface-variant` — derived from `weeklyReductionGrams`: < 0.5g = "Gentle pace", 0.5–1.5g = "Moderate pace", > 1.5g = "Aggressive pace", all appended with "— Sustainable"/"— Challenging" respectively.
- [ ] **Taper Strategy section**: "Taper Strategy" headline (Manrope 2xl bold) with a subtle divider line (`h-px bg-outline-variant/20 flex-grow`). 4 info tiles in a responsive grid (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`):
  - [ ] Start Point: Lucide `History` icon, shows `taperStartGrams` + "Daily"
  - [ ] Est. Completion: Lucide `CalendarCheck` icon, shows calculated end date formatted as "Mon DD, YYYY"
  - [ ] Active Blocks: Lucide `Layers` icon, shows "X Doses/Day" (average doses per day over last 7 days, rounded to nearest integer)
  - [ ] (Comfort Score tile removed from designs — only 3 tiles shown)
  - [ ] Each tile: `bg-surface-container rounded-xl p-5`, icon in `text-primary mb-3`, label in Inter xs uppercase tracking-widest `text-on-surface-variant`, value in Manrope lg bold. `hover:bg-surface-container-high transition-colors`.
- [ ] **Motivational quote**: centered section, `mt-20 mb-10`. Italic Manrope 2xl, `text-on-surface-variant/60`, `max-w-xl mx-auto`. Drawn from a hardcoded array of 5–10 quotes, rotated daily based on `new Date().getDate() % quotes.length`.
- [ ] Old `ConsumptionChart`, `DoseDelayChart`, `TaperChart`, `ResistanceCard`, `InsightCard` components are no longer imported anywhere
- [ ] Typecheck passes

---

### US-006: Build History & Calendar Screen

**Description:** As a user, I want to browse my dose history by month using a calendar view, select any day to see its entries, and view weekly stats — so I can reflect on my patterns.

**Acceptance Criteria:**

- [ ] Replaces the contents of `src/app/history/page.tsx`
- [ ] `TopAppBar` on this screen includes an additional search icon (Lucide `Search`) via the `rightActions` prop
- [ ] **Calendar section**: `aura-gradient rounded-[2rem] p-6 mb-12`
  - [ ] Header: month/year in Manrope 3xl bold `text-on-background`. Subtitle: "Daily average: X.Xg" in Inter sm `text-on-surface-variant` (average of all days with entries that month).
  - [ ] Left/right month navigation arrows: `bg-surface-container-lowest rounded-xl p-3 shadow-sm hover:scale-95 transition-transform`. Uses Lucide `ChevronLeft` / `ChevronRight`.
  - [ ] 7-column grid. Day-of-week headers: Inter 10px bold uppercase tracking-widest `text-on-surface-variant opacity-60`.
  - [ ] Each day cell: small dot (w-1.5 h-1.5 rounded-full) colored by plan adherence. Colors require computing daily total vs daily target for each day:
    - `bg-primary` (#356856): actual <= dailyTarget (at or under target)
    - `bg-primary-container` (#b8eed7): actual <= dailyTarget * 1.2 (slightly over)
    - `bg-primary-dim` (#295c4a): actual > dailyTarget * 1.2 (significantly over)
    - `bg-outline-variant` (#b2b2ab): no doses logged that day
    - If no taper plan exists, all days with entries show `bg-primary`, days without show `bg-outline-variant`
  - [ ] Selected day: `bg-primary-container/40 rounded-xl` background on the cell, day number in `text-primary font-bold`.
  - [ ] Tapping a day selects it and scrolls to the detail section below.
- [ ] **Selected day detail section**:
  - [ ] Date in Manrope xl bold `text-on-background`. Total: "Total daily intake: X.Xg" with the amount in `text-primary font-bold`.
  - [ ] "Add Past Dose" button: `bg-primary text-on-primary rounded-xl px-5 py-2.5 font-medium text-sm`, with Lucide `Plus` icon. Tapping opens an inline form at the top of the dose list with amount input, unit toggle, and date/time picker pre-set to the selected day.
  - [ ] Dose cards: `bg-surface-container-lowest rounded-2xl p-5`, flex row, with subtle `border border-outline-variant/10 shadow-sm` (ghost border, not a solid sectioning border).
    - Left: time-of-day icon in a `w-12 h-12 rounded-xl` container. Morning (before 12): `bg-primary-container/30 text-primary` (Lucide `Sun`). Afternoon (12–16:59): `bg-secondary-container/30 text-secondary` (Lucide `Clock`). Evening (17+): `bg-tertiary-container/30 text-tertiary` (Lucide `Moon`).
    - Center: amount in bold lg `text-on-background`. Time label: "Morning dose • HH:MM AM" in Inter sm `text-on-surface-variant`.
    - Right: edit icon button (Lucide `Pencil`), `text-on-surface-variant hover:text-primary`. Tapping expands the card into an inline edit form (reuse/adapt `EntryEditForm` pattern) allowing amount and timestamp changes, with save and delete actions.
- [ ] **Weekly stats section**: `mt-12`, 2-column grid (`grid-cols-1 md:grid-cols-2 gap-4`).
  - [ ] "Weekly Progress" card: `bg-surface-container rounded-3xl p-6`. Lucide `TrendingDown` icon in `text-primary`. Label: "Weekly Progress" in Inter xs bold uppercase. Value: percentage change in total consumption vs previous week (e.g., "-12% vs last week") in Manrope 2xl bold.
  - [ ] "Consistency" card: `bg-surface-container-high rounded-3xl p-6`. Lucide `BadgeCheck` icon in `text-secondary`. Label: "Consistency" in Inter xs bold uppercase. Value: current streak of consecutive days with at least one dose logged, in Manrope 2xl bold (e.g., "14 day streak").
- [ ] **Floating Action Button**: `fixed right-6 bottom-28`, `w-14 h-14 bg-primary text-on-primary rounded-full shadow-2xl`, Lucide `Plus` icon. `hover:scale-105 active:scale-95`. Visible on mobile only (`md:hidden`). Tapping opens an inline "Add Past Dose" form for the currently selected day (same as the button above).
- [ ] Old `CalendarGrid` component can be deleted or fully rewritten
- [ ] Typecheck passes

---

### US-007: Build Settings Screen

**Description:** As a user, I want to configure my dose units, notification preferences, taper strategy, and export my data — all in a clean, organized layout.

**Acceptance Criteria:**

- [ ] Replaces the contents of `src/app/settings/page.tsx`
- [ ] **Hero section**: "Settings" in Manrope 3.5rem bold, `leading-[1.1] tracking-[-0.02em]`. Subtitle: "Configure your sanctuary and refine your journey at your own pace." in Inter, `text-on-surface-variant mt-2 max-w-xs`.
- [ ] **Dose Calibration card** (full-width): `bg-surface-container-low rounded-[2rem] p-8 relative overflow-hidden`
  - [ ] Lucide `Pill` icon in `text-primary` + "Dose Calibration" in Manrope bold lg `text-on-surface`
  - [ ] "Amount per capsule" label: Inter 11px medium uppercase tracking-wide `text-on-surface-variant`
  - [ ] Input: `bg-surface-container-highest rounded-xl py-4 px-6`, Manrope 2xl bold, `focus:bg-surface-container-lowest` with ghost border transition. "g" suffix absolute-positioned right.
  - [ ] Shared `UnitToggle` component (same as Log screen): `bg-surface-container-highest p-1.5 rounded-full`. Syncs with the Zustand `unit` preference.
  - [ ] Decorative blur orb: `absolute -right-12 -bottom-12 w-48 h-48 bg-primary-container/20 rounded-full blur-3xl`
- [ ] **Mindful Prompts card**: `bg-surface-container rounded-[2rem] p-6`
  - [ ] Lucide `Bell` icon in `text-secondary` + "Mindful Prompts" in Manrope bold `text-on-surface`
  - [ ] Master toggle: custom toggle switch, `w-12 h-6 bg-primary-container rounded-full` when on, `bg-surface-container-highest` when off. White knob with shadow.
  - [ ] "Daily Log Reminder" row: `bg-surface-container-lowest/50 rounded-xl p-4`. Text in Inter sm medium `text-on-surface-variant`. Time shown as `text-primary text-xs font-bold` (hardcoded "09:00 AM" — UI only, no scheduling logic).
  - [ ] "Weekly Progress Report" row: same style but `opacity-60` and a toggle-off indicator. Non-functional in this phase.
- [ ] **Taper Strategy card**: `bg-surface-container rounded-[2rem] p-6`
  - [ ] Lucide `TrendingDown` icon in `text-tertiary` + "Taper Strategy" in Manrope bold `text-on-surface`
  - [ ] **Reduction Intensity indicator**: derived from `weeklyReductionGrams` in Zustand store. Labels: < 0.5g/week → "Gentle", 0.5–1.5g → "Moderate", > 1.5g → "Aggressive". Shown as two lines: "Reduction Intensity" (Inter 11px bold uppercase `text-on-surface-variant`) and current label (Inter 11px bold `text-primary`). Progress bar below: `h-1.5 bg-surface-container-highest rounded-full`, fill `bg-primary`, width 33% (Gentle), 66% (Moderate), 100% (Aggressive).
  - [ ] "Edit Plan Details" button: `w-full mt-2 py-3 rounded-xl bg-surface-container-highest text-on-surface font-semibold text-sm hover:bg-surface-container-high`. Tapping opens the `TaperSetupScreen` component, pre-populated with current plan values from the Zustand store.
- [ ] **Export card** (full-width): `bg-primary text-on-primary rounded-[2rem] p-8`, flex row on md.
  - [ ] "Backup your journey" in Manrope bold xl. Description: "Export your log history as a PDF for medical consultation or personal archiving." in `text-on-primary/70 text-sm`.
  - [ ] "Export Data" button: `bg-primary-container text-on-primary-container rounded-xl px-8 py-4 font-bold hover:bg-primary-fixed-dim active:scale-95`. On click: shows a toast/alert saying "PDF export coming soon" (no actual export in this phase).
- [ ] Developer tools section (seed data, clear data) removed from the settings page
- [ ] Typecheck passes

---

### US-008: Restyle TaperSetupScreen

**Description:** As a user, I want the taper plan setup/edit screen to match the Editorial Serenity design so it doesn't feel visually jarring when launched from Settings or on first run.

**Acceptance Criteria:**

- [ ] `TaperSetupScreen` component restyled with the Editorial Serenity design tokens
- [ ] Background: `bg-background` or `aura-gradient`
- [ ] Heading in Manrope bold, body text in Inter
- [ ] Form inputs use `bg-surface-container-highest rounded-xl` style with ghost border focus states (matching Settings screen inputs)
- [ ] Unit toggle uses the shared `UnitToggle` component
- [ ] "Start My Plan" / "Save Changes" button: `bg-primary text-on-primary rounded-2xl` (primary button style)
- [ ] "Skip for now" button: `text-on-surface-variant` subtle link style (only shown on first-run, not when editing)
- [ ] When opened from Settings "Edit Plan Details", pre-populates with current `taperStartGrams`, `weeklyReductionGrams`, `capsuleWeight`, and `unit` from the Zustand store. Button text changes to "Save Changes".
- [ ] Typecheck passes

---

### US-009: Remove Deprecated Features and Components

**Description:** As a developer, I need to clean up features and components that are no longer part of the redesigned app so the codebase stays lean.

**Acceptance Criteria:**

- [ ] `CravingDrawer` component file deleted
- [ ] `DoseDrawer` component file deleted
- [ ] `InsightCard` component file deleted
- [ ] `ResistanceCard` component file deleted
- [ ] `ConsumptionChart` component file deleted
- [ ] `DoseDelayChart` component file deleted
- [ ] `TaperChart` component file deleted
- [ ] Old `TabBar` component file deleted (should already be removed in US-003, verify)
- [ ] Old `SummaryCard` component file deleted
- [ ] Old `CalendarGrid` component file deleted (if not already replaced in US-006)
- [ ] `GradientSlider` component file deleted (no longer used without craving/mood UI)
- [ ] `useCravingResistance` hook file deleted
- [ ] `useFirstDoseDelay` hook file deleted
- [ ] `insightEngine.ts` (or equivalent) in `src/lib/` deleted
- [ ] `useTodayStats` hook updated: remove craving-related queries and return values. Only returns dose data.
- [ ] `useDayEntries` hook updated: remove craving-related queries. Only returns doses for a given day.
- [ ] Mood field no longer displayed in any dose logging UI (database `mood` column remains for backward compatibility)
- [ ] `vaul` package uninstalled from `package.json` (`npm uninstall vaul`)
- [ ] `/progress` route directory (`src/app/progress/`) deleted
- [ ] No dead imports or unused exports remain across the entire codebase
- [ ] Typecheck and lint pass with zero errors

---

### US-010: Update Test Suite

**Description:** As a developer, I need the test suite to reflect the new codebase — removing tests for deleted components and updating tests for changed behavior.

**Acceptance Criteria:**

- [ ] Delete test files for removed components: `CravingDrawer.test.tsx`, `DoseDrawer.test.tsx`, `GradientSlider.test.tsx`
- [ ] Delete test file for removed feature: `insightEngine.test.ts`
- [ ] Delete test file for removed hook: `useFirstDoseDelay.test.ts`
- [ ] Update `useTodayStats.test.ts`: remove craving-related test cases, verify dose-only behavior
- [ ] Update `useDayEntries` tests (if they exist): remove craving test cases
- [ ] Update `EntryEditForm.test.tsx`: remove craving editing test cases, ensure dose editing still passes
- [ ] Update `page.test.tsx` (home/log screen): update to test new inline logging form, daily total card, plan adherence card, timeline. Remove tests for old drawer-based flow.
- [ ] Update `TaperSetupScreen.test.tsx`: verify tests still pass with restyled component. Add test for pre-populated edit mode.
- [ ] All remaining tests pass (`npm run test`)
- [ ] No test file imports deleted modules
- [ ] Typecheck passes

---

### US-011: Data Continuity Verification

**Description:** As a user, I want my existing dose logs and taper plan to work seamlessly with the redesigned app so I don't lose any data.

**Acceptance Criteria:**

- [ ] Existing doses in IndexedDB (Dexie) load and display correctly in the new Log timeline and History views
- [ ] Existing taper plan settings (`taperStartDate`, `taperStartGrams`, `weeklyReductionGrams`) in Zustand/localStorage map correctly to the Plan Overview screen's calculations (countdown, daily target, reduction rate)
- [ ] The `cravings` table remains in the Dexie database schema but is no longer queried or displayed by any component
- [ ] Unit preference (`grams`/`capsules`) and `capsuleWeight` settings carry over to the new Settings screen and Log screen unit toggles
- [ ] The `taperSetupDismissed` flag continues to work: if `true` and no plan exists, the no-plan state is shown (not the setup screen)
- [ ] No data loss occurs — verified by: seed sample data, navigate all 4 screens, confirm data appears
- [ ] Typecheck passes

## Functional Requirements

- FR-1: Replace the current 4-tab navigation (Today, History, Progress, Settings) with new tabs: Log (`/`), Plan (`/plan`), History (`/history`), Settings (`/settings`)
- FR-2: Implement the Editorial Serenity design system via Tailwind v4 CSS-first configuration (`@theme inline` in `globals.css`): full color palette, Manrope/Inter fonts via `next/font/google`, tonal layering, aura gradient, ambient shadows
- FR-3: The Log screen must display an inline dose entry form with amount input, unit toggle, quick-log chips (which fill the input but do not auto-submit), and a "Record Dose" submit button
- FR-4: The Log screen must show today's total consumption, plan adherence percentage with progress bar, and remaining daily allowance — or a "Set up your plan" prompt if no taper plan exists
- FR-5: The Log screen must display a timeline of today's doses with time-of-day labels (Morning/Afternoon/Evening derived from timestamp hour) and amounts
- FR-6: After recording a dose, the input must clear and a brief success toast must appear
- FR-7: The Log screen always logs doses with the current timestamp (no date/time picker). Backdated entries are only possible via History screen's "Add Past Dose" button.
- FR-8: The Plan screen must show a dynamic countdown headline based on estimated completion date, or a "create your plan" CTA if no plan exists
- FR-9: The Plan screen must display a 7-day progress bar chart with an ON TRACK / NEEDS ATTENTION / OFF TRACK status badge based on 7-day average vs daily target
- FR-10: The Plan screen must show current daily target, reduction rate with pace label (Gentle/Moderate/Aggressive derived from weeklyReductionGrams), and taper strategy metadata (start point, estimated completion, active doses/day)
- FR-11: The Plan screen must display a motivational quote rotated daily from a hardcoded set of 5–10 quotes
- FR-12: The History screen must render a month calendar with dot indicators colored by plan adherence per day: primary (at/under target), primary-container (slightly over, <=120%), primary-dim (significantly over), outline-variant (no data)
- FR-13: The History screen must allow selecting a day to view individual dose entries with inline edit capability
- FR-14: The History screen must show weekly progress (% change vs previous week) and consistency streak stats
- FR-15: The History screen must support adding past doses via an "Add Past Dose" button that opens an inline form with date/time picker
- FR-16: The Settings screen must provide capsule weight configuration with a number input
- FR-17: The Settings screen must include a unit toggle (Grams/Capsules) using the shared `UnitToggle` component, persisted to Zustand preferences
- FR-18: The Settings screen must show notification/reminder configuration UI (Daily Log Reminder with time, Weekly Progress Report toggle) — UI only, no actual scheduling
- FR-19: The Settings screen must display taper strategy summary with reduction intensity (Gentle/Moderate/Aggressive derived from weeklyReductionGrams) and an "Edit Plan Details" button that opens the restyled TaperSetupScreen pre-populated with current values
- FR-20: The Settings screen must provide a "Backup your journey" export section. The "Export Data" button shows a "coming soon" toast (no actual PDF export in this phase)
- FR-21: All screens must use the shared `TopAppBar` and `BottomNavBar` components
- FR-22: Active bottom nav tab must be visually indicated with a `primary-container` pill background
- FR-23: Remove all craving logging, mood tracking, AI insight features, and their associated components/hooks from the UI and codebase
- FR-24: All icons use Lucide React (mapped from the Material Symbols shown in designs). No icon font loaded.
- FR-25: The `vaul` package must be removed from dependencies

## Non-Goals

- No dark mode implementation in this phase (light mode only)
- No craving logging or tracking
- No mood tracking on dose entries
- No AI-generated insights
- No first-dose-delay analytics
- No craving resistance statistics
- No push notification scheduling (Settings shows reminder UI but no actual notification logic)
- No actual PDF export (Export Data button shows "coming soon" toast)
- No changes to the Dexie database schema
- No Material Symbols icon font — all icons mapped to Lucide React equivalents

## Technical Considerations

- **Tailwind v4 (CSS-first):** This project uses Tailwind v4, which configures themes via `@theme inline` blocks in `globals.css` and CSS custom properties — there is no `tailwind.config.ts` file. All color tokens, font families, border radius values, and custom utilities must be defined in `globals.css`.
- **Font Loading:** Use `next/font/google` for Manrope and Inter. Remove the existing Geist/Geist Mono font imports. The `--font-geist-sans` and `--font-geist-mono` CSS variables must be replaced with `--font-headline` and `--font-body`.
- **Icon Mapping:** The Stitch designs reference Material Symbols Outlined icons. These must be mapped to Lucide React equivalents: `spa` → `Flower2`, `monitoring` → `Activity`, `edit_note` → `PenLine`, `query_stats` → `TrendingDown`, `history` → `Clock`, `settings` → `Settings`, `schedule` → `Clock`, `wb_sunny` → `Sun`, `dark_mode` → `Moon`, `trending_down` → `TrendingDown`, `info` → `Info`, `calendar_today` → `Calendar`, `search` → `Search`, `chevron_left`/`right` → `ChevronLeft`/`ChevronRight`, `add` → `Plus`, `edit` → `Pencil`, `medication` → `Pill`, `notifications` → `Bell`, `speed` → `Gauge`, `event_available` → `CalendarCheck`, `layers` → `Layers`, `verified` → `BadgeCheck`, `monitor_heart` → removed (Comfort Score removed).
- **No-Border Rule:** 1px solid borders are prohibited for sectioning. Use background color shifts between surface tiers. The one exception: dose cards in History use a ghost border (`border border-outline-variant/10`) for subtle card definition, consistent with the design system's "Ghost Border Fallback" rule.
- **Chart Implementation:** The Plan Overview bar chart uses Recharts (already installed). Style it to match the editorial aesthetic: no grid lines, no axis labels (only day labels below), rounded bar tops, primary color palette, transparent background.
- **Shared Components:** Extract `UnitToggle` as a reusable component used by both the Log screen (New Entry) and Settings screen (Dose Calibration). It reads/writes the Zustand `unit` preference.
- **Responsive Layout:** Designs are mobile-first (390px width). Bento grid layouts use `md:` breakpoints for wider screens. The FAB on History is `md:hidden`.
- **Service Worker:** Font changes (Geist → Manrope/Inter) may affect cached assets. `next/font` handles font caching via Next.js build pipeline; no manual SW cache updates needed, but note this in testing.
- **Stitch HTML Reference:** The Stitch project HTML files provide exact Tailwind classes and layout structure. They use CDN Tailwind v3 syntax, but the class names map directly to Tailwind v4 utilities. Reference these for pixel-accurate implementation.

## Success Metrics

- All 4 screens (Log, Plan, History, Settings) visually match the Stitch designs when viewed at 390px width
- No regressions in core dose logging and retrieval functionality
- Zero TypeScript errors and zero lint violations
- All tests pass (`npm run test`)
- Page load time remains under 2 seconds on a 3G connection (no regression from font loading)
- All existing dose data displays correctly in the new UI without manual migration
- Lighthouse Performance score remains above 90

## Open Questions

- Should the developer tools (seed sample data, clear all data) be moved to a hidden debug menu accessible via a gesture/URL param, or fully removed? (Currently: removed from Settings UI per designs)
- The search icon on the History top bar — what does it search? Full-text search across dose entries by date/amount? Or is it a shortcut to jump to a specific date? (Currently: renders the icon but no search functionality specified)
</prd>
