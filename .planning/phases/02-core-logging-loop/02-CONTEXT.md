# Phase 2: Core Logging Loop - Context

**Gathered:** 2026-03-10
**Status:** Ready for planning

<domain>
## Phase Boundary

Users can log a dose or craving in under 10 seconds and see their day at a glance. Includes dose entry with numpad, craving logging, Today screen as the app home, history with calendar view, and entry editing/deletion. Navigation infrastructure (bottom tab bar) is established here. Onboarding, taper plans, goals, and progress charts are separate phases.

</domain>

<decisions>
## Implementation Decisions

### Dose entry flow
- Full-screen modal with custom numpad overlay — opens from "Log Dose" button on Today screen
- Numpad layout: digits 0-9, decimal point, backspace — large touch targets for mobile
- Amount display at top shows current input with unit label
- Unit toggle (grams/capsules) on the numpad screen — remembers last used unit from Zustand preferences
- Always starts empty — no pre-fill of last dose amount (prevents accidental duplicates)
- Optional mood tag (rough/okay/good) as three small buttons below unit toggle, before Confirm — visible but never required
- "Resisting? Log as craving instead →" text link at bottom of modal — pivots to craving flow
- Dose time auto-fills to now (editable via time picker on the numpad screen)

### Dose confirmation
- Brief green checkmark toast ("Logged 4.5g") for ~1.5 seconds after Confirm
- Modal auto-closes back to Today screen — fastest path back
- Today screen updates immediately with new entry in timeline

### Today screen layout
- Summary card at top: today's running total, dose count, time since last dose
- Pre-baseline state: show "4.5g / --" with placeholder hint like "Set a goal after your first week" (target appears after Phase 3)
- Two prominent action buttons below summary: "Log Dose" and "Log Craving"
- Interleaved timeline below buttons: all doses and cravings in chronological order, visually distinct (● for doses, ○ for cravings)
- Today screen is the app's home/default screen (root route)

### Navigation
- Fixed bottom tab bar with 3 tabs: Today (home), History, Settings
- Standard mobile PWA pattern — always accessible from any screen
- Settings page already exists from Phase 1; integrate into tab bar

### Craving logging
- Tapping "Log Craving" immediately saves the craving (true one-tap logging)
- After save, toast-style card slides up from bottom with intensity prompt: "How strong? [1] [2] [3] [4] [5]"
- Auto-dismisses after 3 seconds if no selection — craving is already saved either way
- Craving entries in timeline use "Craving resisted" label with calm green accent — subtle positive framing, not celebratory
- Cravings accessible from dose modal via "log as craving instead" link

### History view
- Calendar view: monthly calendar grid with dots on days that have entries
- Dots only — no color coding by consumption amount (avoids shame/judgment for high-dose days)
- Tapping a day navigates to full-screen day detail page
- Day detail shows: date header with daily total, chronological list of doses and cravings
- Previous/next day navigation buttons on day detail page
- Back button returns to calendar view

### Entry editing
- Tap any entry on the day detail page to open edit mode
- Edit fields: amount, time, mood (for doses); intensity (for cravings)
- Save and Delete buttons in edit view
- Delete requires confirmation to prevent accidents

### Claude's Discretion
- Exact toast animation and timing details
- Numpad button sizing and spacing
- Calendar component implementation approach
- Loading skeleton designs for async data
- Empty state messaging for days with no entries
- Exact edit form layout and field styling
- Time picker component choice

</decisions>

<specifics>
## Specific Ideas

- "Resisting? Log as craving instead" — this link in the dose modal captures a real moment: user reaches for a dose, decides not to, and that decision should be recorded as a win
- Interleaved timeline on Today screen mirrors how the day actually unfolds — doses and cravings in real time order tells the full story
- Calendar dots are intentionally non-judgmental — no heat maps, no red days, just "you logged something"
- The 10-second goal drives everything: full-screen modal (no navigation), numpad (no keyboard), auto-close on confirm (no extra taps)

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/lib/db.ts`: Dose and Craving interfaces already defined with all needed fields (amount, unit, gramsEquivalent, timestamp, mood, intensity)
- `src/lib/store.ts`: `usePreferences` hook with unit/capsuleWeight — dose entry can read preferred unit
- `src/hooks/useHasMounted.ts`: Hydration safety for any component reading persisted state
- `src/components/AppInit.tsx`: App initialization (storage persistence) — already in root layout

### Established Patterns
- Dexie EntityTable with `useLiveQuery` for reactive data reads (client-side only)
- Zustand persist for lightweight preferences (localStorage)
- Green palette: `bg-green-50`, `text-green-800`, `border-green-600`, `rounded-xl` buttons
- `useHasMounted` guard before rendering persisted state
- Settings page pattern: `max-w-md` centered layout

### Integration Points
- `src/app/layout.tsx`: Add bottom tab bar navigation component (wraps `{children}`)
- `src/app/page.tsx`: Replace placeholder with Today screen
- `src/app/settings/page.tsx`: Already exists — integrate into tab bar navigation
- New routes: `/history` (calendar), `/history/[date]` (day detail)
- New components: `DoseModal`, `CravingToast`, `TabBar`, `Calendar`, `Timeline`

</code_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 02-core-logging-loop*
*Context gathered: 2026-03-10*
