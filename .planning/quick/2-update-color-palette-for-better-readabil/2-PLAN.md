---
phase: quick-2
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - src/app/globals.css
  - src/app/layout.tsx
  - src/app/manifest.ts
  - src/app/page.tsx
  - src/app/settings/page.tsx
  - src/app/history/page.tsx
  - src/app/history/[date]/page.tsx
  - src/components/DoseModal.tsx
  - src/components/Numpad.tsx
  - src/components/Timeline.tsx
  - src/components/BaselineBanner.tsx
  - src/components/CravingToast.tsx
  - src/components/TabBar.tsx
  - src/components/GoalSetupCard.tsx
  - src/components/MilestoneCard.tsx
  - src/components/SummaryCard.tsx
  - src/components/TaperPlanCard.tsx
  - src/components/OnboardingFlow.tsx
  - src/components/OnboardingGate.tsx
  - src/components/EntryEditForm.tsx
  - src/components/ErrorBoundary.tsx
  - src/components/CalendarGrid.tsx
autonomous: false
must_haves:
  truths:
    - "App background is clean white/neutral, not mint green"
    - "All text meets WCAG AA contrast ratios (4.5:1 for body, 3:1 for large text)"
    - "Accent colors are used sparingly for interactive elements and semantic meaning"
    - "Craving UI uses warm tones distinct from dose UI"
    - "Mood tags retain semantic color meaning (rose=rough, amber=okay, green=good)"
  artifacts:
    - path: "src/app/globals.css"
      provides: "Updated CSS custom properties with modern palette"
      contains: "--background"
    - path: "src/app/manifest.ts"
      provides: "Updated PWA colors"
  key_links:
    - from: "src/app/globals.css"
      to: "all components"
      via: "CSS custom properties and Tailwind classes"
      pattern: "bg-|text-|border-"
---

<objective>
Replace the dated mint-green color palette with a modern, sophisticated design system.

Purpose: The current #f0fdf4 mint-green background with saturated green accents looks washed out and dated. The new palette uses clean white/neutral backgrounds, refined accent colors with strong contrast, and purposeful color usage -- matching the quality bar of modern apps like Linear or Arc.

Output: Updated globals.css palette + all component color classes replaced across ~20 files.
</objective>

<execution_context>
@/Users/tsaylor/.claude/get-shit-done/workflows/execute-plan.md
@/Users/tsaylor/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@src/app/globals.css
@src/app/layout.tsx
@src/app/manifest.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Define new color palette and update CSS custom properties</name>
  <files>src/app/globals.css, src/app/layout.tsx, src/app/manifest.ts</files>
  <action>
Replace the color palette in globals.css :root with a modern, clean system. Design direction: white background, warm neutral grays, teal-inflected accent (calming but modern), warm amber for cravings, semantic mood colors.

New palette to define in :root CSS custom properties:

**Backgrounds:**
- --background: #ffffff (clean white, not mint)
- Dark mode --background: #0a0a0a (keep as-is)

**Primary accent (teal-green -- calming, modern, high contrast on white):**
- --taper-primary-50: #f0fdfa (very subtle tint for hover states)
- --taper-primary-100: #ccfbf1 (light backgrounds)
- --taper-primary-500: #14b8a6 (medium -- progress bars, secondary text)
- --taper-primary-600: #0d9488 (buttons, interactive elements -- 4.6:1 contrast on white)
- --taper-primary-700: #0f766e (text on light backgrounds -- 6.1:1 contrast on white)
- --taper-primary-800: #115e59 (headings, strong text -- 8.5:1 contrast on white)

**Neutral (warm gray, not cool/blue):**
- --taper-neutral-50: #fafaf9 (subtle background sections)
- --taper-neutral-100: #f5f5f4 (card skeleton loading)
- --taper-neutral-200: #e7e5e4 (borders, dividers)
- --taper-neutral-300: #d6d3d1 (disabled states)
- --taper-neutral-400: #a8a29e (placeholder text)
- --taper-neutral-500: #78716c (secondary text)
- --taper-neutral-800: #292524 (body text)
- --taper-neutral-900: #1c1917 (headings)

**Semantic -- Cravings (warm amber, keep but refine):**
- --taper-amber-50: #fffbeb (keep)
- --taper-amber-100: #fef3c7 (keep)
- --taper-amber-200: #fde68a (keep)
- --taper-amber-500: #f59e0b (keep)
- --taper-amber-600: #d97706 (keep)
- --taper-amber-700: #b45309 (keep)

**Semantic -- Mood rough (rose, keep):**
- Keep existing rose values

**Semantic -- Mood okay (amber, same as craving):**
- Keep existing sand/amber values

**Semantic -- Mood good (use primary accent instead of pure green):**
- Reuse --taper-primary-600 for "good" mood active state

Remove the old --taper-green-* variables entirely. Keep the --foreground as #1c1917 (warm near-black).

Update the glow-pulse animation to use the new primary color (rgba from teal-600 instead of green-600).

In src/app/layout.tsx: Change theme-color meta tag from "#16a34a" to "#0d9488".

In src/app/manifest.ts: Change background_color from '#f0fdf4' to '#ffffff'. Change theme_color from '#16a34a' to '#0d9488'.
  </action>
  <verify>
    <automated>cd /Users/tsaylor/projects/taper && grep -c "f0fdf4" src/app/globals.css src/app/manifest.ts src/app/layout.tsx; echo "Should be 0 occurrences total"</automated>
  </verify>
  <done>New palette defined in CSS custom properties. No references to old mint green (#f0fdf4) or old green (#16a34a) in globals.css, manifest.ts, or layout.tsx. Dark mode preserved.</done>
</task>

<task type="auto">
  <name>Task 2: Replace all component color classes with new palette</name>
  <files>src/app/page.tsx, src/app/settings/page.tsx, src/app/history/page.tsx, src/app/history/[date]/page.tsx, src/components/DoseModal.tsx, src/components/Numpad.tsx, src/components/Timeline.tsx, src/components/BaselineBanner.tsx, src/components/CravingToast.tsx, src/components/TabBar.tsx, src/components/GoalSetupCard.tsx, src/components/MilestoneCard.tsx, src/components/SummaryCard.tsx, src/components/TaperPlanCard.tsx, src/components/OnboardingFlow.tsx, src/components/OnboardingGate.tsx, src/components/EntryEditForm.tsx, src/components/ErrorBoundary.tsx, src/components/CalendarGrid.tsx</files>
  <action>
Systematically replace Tailwind color classes across all component files. Use these mapping rules:

**Page backgrounds (bg-green-50 -> bg-white or bg-stone-50):**
- All `bg-green-50` on main/page containers -> `bg-white` (clean white background)
- DoseModal full-screen bg-green-50 -> `bg-white`
- OnboardingGate/OnboardingFlow bg-green-50 -> `bg-white`
- ErrorBoundary bg-green-50 -> `bg-white`

**Card borders (border-green-100 -> border-stone-200):**
- All `border-green-100` -> `border-stone-200` (subtle warm gray border)
- `border-green-200` -> `border-stone-200`

**Heading text (text-green-800 -> text-stone-900):**
- All `text-green-800` -> `text-stone-900` (near-black, max readability)

**Secondary text (text-green-700/600 -> text-teal-700/600):**
- `text-green-700` -> `text-teal-700` (accent color for labels, secondary headings)
- `text-green-600` -> `text-teal-600` (unit labels, progress text)
- `text-green-500` -> `text-teal-500` (timeline dots, tertiary)
- `text-green-400` -> `text-stone-400` (very subtle text -- use neutral, not accent)
- `text-green-300` -> `text-stone-300` (empty states)

**Interactive elements (bg-green-600 -> bg-teal-600):**
- All `bg-green-600` (buttons) -> `bg-teal-600`
- All `active:bg-green-700` -> `active:bg-teal-700`
- All `border-green-600` -> `border-teal-600`
- All `focus:ring-green-400` -> `focus:ring-teal-400`
- All `focus:border-green-600` -> `focus:border-teal-600`

**Light accent backgrounds (bg-green-100/50 -> bg-stone-100/50):**
- `bg-green-100` (skeleton loaders, progress bar tracks) -> `bg-stone-100`
- `bg-green-50` used as subtle fill (inside cards, info boxes) -> `bg-stone-50`
- `active:bg-green-100` -> `active:bg-stone-100`
- `hover:border-green-400` -> `hover:border-teal-400`

**Progress bars:**
- `bg-green-100` (track) -> `bg-stone-200`
- `bg-green-500` / `bg-green-600` (fill) -> `bg-teal-500` / `bg-teal-600`

**TabBar:**
- `text-green-700` (active tab) -> `text-teal-700`
- `border-green-200` -> `border-stone-200`

**Calendar:**
- `ring-green-300` (today ring) -> `ring-teal-300`
- `bg-green-500` (dot) -> `bg-teal-500`

**Mood "good" tag (special case):**
- `bg-green-600 text-white border-green-600` (active good mood) -> `bg-teal-600 text-white border-teal-600`
- `bg-green-100 text-green-600` (good mood pill in history) -> `bg-teal-100 text-teal-700`

**Settings page toggle buttons:**
- `border-green-600 bg-green-600` (selected) -> `border-teal-600 bg-teal-600`
- `border-green-200 bg-white text-green-700 hover:border-green-400` -> `border-stone-200 bg-white text-stone-700 hover:border-teal-400`
- `bg-green-200` (skeleton) -> `bg-stone-200`

**OnboardingFlow hardcoded hex:**
- Lines with `style={{ borderColor: ... '#16a34a' ...}}` -> change '#16a34a' to '#0d9488'

**Craving/Amber colors: KEEP AS-IS.** All amber-* and rose-* classes stay unchanged. These are semantically correct.

**Milestone card: KEEP AS-IS.** Amber styling for milestones is correct.

**Gray classes: KEEP AS-IS.** Existing text-gray-500, text-gray-300, border-gray-300 etc are fine as neutral UI chrome.

After all replacements, run `grep -rn "green-" --include="*.tsx" --include="*.ts" src/` to confirm zero remaining green-* Tailwind classes (there should be none).
  </action>
  <verify>
    <automated>cd /Users/tsaylor/projects/taper && grep -rn "green-" --include="*.tsx" --include="*.ts" --include="*.css" src/ | grep -v node_modules | grep -v ".test." | wc -l; echo "Should be 0 lines with green- classes"</automated>
  </verify>
  <done>All green-* Tailwind classes replaced. Zero occurrences of "green-" in any source file. Amber/rose/gray classes preserved. App compiles without errors (next build succeeds).</done>
</task>

<task type="checkpoint:human-verify" gate="blocking">
  <what-built>Complete color palette overhaul: white backgrounds, teal accents, warm neutral grays, preserved semantic amber/rose colors. All ~20 component files updated.</what-built>
  <how-to-verify>
    1. Run `npm run dev` and open http://localhost:3000
    2. Check main page: white background, teal "Log Dose" button, clean card borders
    3. Tap "Log Dose": modal has white background, teal confirm button, mood tags work (rose/amber/teal)
    4. Check number pad: buttons have stone-200 borders on white (not green borders on mint)
    5. Navigate to History: white background, teal calendar dot
    6. Navigate to Settings: teal selected toggle states, stone borders
    7. Overall impression: modern, clean, high contrast, calming but not dated
  </how-to-verify>
  <resume-signal>Type "approved" or describe specific color issues to fix</resume-signal>
</task>

</tasks>

<verification>
- `grep -rn "green-" --include="*.tsx" --include="*.ts" --include="*.css" src/` returns zero matches
- `grep -rn "f0fdf4" src/` returns zero matches
- `grep -rn "#16a34a" src/` returns zero matches
- `npm run build` completes without errors
- All amber-* and rose-* classes remain intact for semantic craving/mood colors
</verification>

<success_criteria>
- App uses white (#ffffff) background instead of mint green (#f0fdf4)
- Primary accent is teal (teal-600 #0d9488) instead of green (green-600 #16a34a)
- All heading text is near-black (stone-900) for maximum readability
- Borders use warm neutral (stone-200) instead of green tints
- Zero remaining green-* Tailwind classes in source
- Craving amber and mood rose colors preserved unchanged
- PWA manifest and theme-color updated
- Visual verification confirms modern, high-contrast appearance
</success_criteria>

<output>
After completion, create `.planning/quick/2-update-color-palette-for-better-readabil/2-SUMMARY.md`
</output>
