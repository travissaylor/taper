# Phase 6: Logging Drawers - Context

**Gathered:** 2026-03-10
**Status:** Ready for planning

<domain>
## Phase Boundary

Users log doses and cravings via bottom drawers (not full-screen modals) with the device keyboard, mood/intensity gradient sliders, and unit toggle. The dose drawer includes a collapsible Advanced section for backfilling entries with custom date/time. Craving drawer follows the same visual pattern. This replaces the existing DoseModal and CravingToast components.

</domain>

<decisions>
## Implementation Decisions

### Unit toggle in drawer
- Tap the unit label ("g" or "caps") next to the amount display to toggle — no segmented control or extra UI chrome
- Auto-convert the entered amount on toggle using capsule weight from settings (e.g., 4.5g ÷ 0.5g/cap = 9 caps)
- Persist the toggled unit to Zustand preferences — next drawer open remembers last-used unit (matches existing DoseModal behavior)
- Round converted amounts to 1 decimal place; drop trailing .0 (4.5g → 9 caps, 3.2g → 6.4 caps)

### Claude's Discretion
- Drawer height, snap points, and animation behavior (vaul configuration)
- iOS keyboard avoidance strategy (vaul #619 — spike needed on physical device)
- Confirm button placement relative to keyboard
- Mood gradient slider presentation in dose drawer (replacing discrete rough/okay/good buttons with GradientSlider red→yellow→green)
- Intensity gradient slider presentation in craving drawer (replacing 1-5 number buttons with GradientSlider)
- Whether sliders start visible or hidden, default values, label placement
- Advanced section (backfill) layout: date/time picker style, collapsed by default
- Overall drawer layout and spacing
- Dose confirmation feedback (currently green checkmark toast)
- "Resisting? Log as craving instead" link placement in drawer context

</decisions>

<specifics>
## Specific Ideas

- Unit label tap-to-toggle is consistent with Phase 7's planned tap-to-toggle on Today page (daily total grams/capsules)
- The 10-second logging goal drives every decision — drawer should be faster than the current full-screen modal
- Conversion should feel instant and seamless, not require re-entry

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- GradientSlider (src/components/GradientSlider.tsx): Built in Phase 5, configurable colors[] prop — ready for mood (red→yellow→green) and intensity configurations
- sanitizeDecimalInput (src/components/DoseModal.tsx): Input sanitization for decimal values — extract and reuse
- usePreferences (src/lib/store.ts): Unit and capsuleWeight already in Zustand with persist — drawer reads and writes these directly
- db.doses.add / db.cravings.add (src/lib/db.ts): Dose and Craving interfaces already defined with mood and intensity fields

### Established Patterns
- `type="text" inputMode="decimal"` for numeric input (never type=number) — established in Phase 5
- Zustand persist with versioned migrations for preferences
- Dexie useLiveQuery for reactive data reads
- useHasMounted guard for hydration safety
- Teal-600 as primary action color, stone grays for secondary elements

### Integration Points
- DoseModal (src/components/DoseModal.tsx): Replace entirely with new DoseDrawer component
- CravingToast (src/components/CravingToast.tsx): Replace entirely with new CravingDrawer component
- Today page (src/app/page.tsx): Update "Log Dose" and "Log Craving" buttons to open drawers instead of modal/toast
- vaul library: Not yet installed — needs pnpm add vaul (confirmed React 19 compatible ^1.1.2)
- iOS keyboard: vaul issue #619 — confirm button must remain visible above keyboard on iPhone

</code_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 06-logging-drawers*
*Context gathered: 2026-03-10*
