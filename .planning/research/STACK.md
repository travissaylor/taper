# Stack Research

**Domain:** Local-only health/wellness PWA — v1.1 refactor features
**Researched:** 2026-03-10
**Confidence:** HIGH (vaul React 19 support confirmed via GitHub releases; lucide-react version confirmed via npm; gradient slider approach confirmed via MDN + Tailwind community; Recharts ComposedChart confirmed via official docs)

## Context

This document covers **only the new additions** needed for the v1.1 refactor. The existing validated stack — Next.js 16.1.6, React 19.2.3, Tailwind CSS 4, TypeScript, pnpm, Dexie 4.3.0, dexie-react-hooks, Recharts 3.8.0, date-fns, Zustand — is already in place and not reconsidered here.

---

## Recommended Stack

### New Libraries to Add

| Library | Version | Purpose | Why Recommended |
|---------|---------|---------|-----------------|
| `vaul` | ^1.1.2 | Bottom drawer with gesture dismiss for dose/craving logging | Only React bottom-sheet library that handles iOS Safari keyboard elevation correctly out of the box (via Visual Viewport API). Used in production by Linear and Vercel. Unstyled — composable with Tailwind. React 19 support added in v1.1.1, confirmed in v1.1.2 peer dep fix. Depends only on `@radix-ui/react-dialog` which is already common. |
| `lucide-react` | ^0.577.0 | Icon set for icons-only bottom nav and action buttons | Ships every icon as a named ES module export — fully tree-shaken so only imported icons reach the bundle. Consistent 24px stroke-based design reads well at nav icon sizes. 1000+ icons including `pill`, `activity`, `calendar-days`, `chart-line`, `settings-2` which map directly to the five nav destinations. Actively maintained (published 6 days before research date). |

### No Additional Libraries Needed

| Feature | Approach | Why No Library |
|---------|----------|----------------|
| Numeric device keyboard | Native `<input inputMode="decimal" type="number">` | `inputMode="decimal"` is the standard HTML attribute for triggering the decimal number keyboard on iOS/Android. No library provides anything beyond what the platform already does. Works in all PWA contexts. |
| Gradient color slider (red→yellow→green) | Native `<input type="range">` + CSS custom properties + inline style | The gradient is a static interpolation: hsl(0, 80%, 50%) → hsl(60, 80%, 50%) → hsl(120, 70%, 40%). This maps directly to a CSS `linear-gradient` on the track. Computing the thumb position for the filled-track gradient requires one line of inline style: `background: linear-gradient(to right, [gradient] ${value * 100}% , #gray ${value * 100}%)`. Tailwind v4 arbitrary values handle the cross-browser pseudo-element overrides (`[&::-webkit-slider-runnable-track]`, `[&::-moz-range-track]`). No external library justified. |
| Taper plan timeline visualization | Recharts `<ComposedChart>` with two `<Line>` components | Already using Recharts. `ComposedChart` overlays multiple line series in a single chart — one Line for actual daily dose, one for the planned taper curve (dashed), using different `dataKey` mappings. `ReferenceLine` marks today. Future-dated points are passed as null for actual data so the dashed plan line projects forward. Zero new dependencies. |

---

## Installation

```bash
# Add the two new dependencies
pnpm add vaul lucide-react
```

All other features (numeric keyboard, gradient slider, taper chart) are implemented in-component with existing Tailwind CSS and Recharts.

---

## Integration Notes

### vaul — Bottom Drawer

The drawer wraps around the log form. Structure matches shadcn/ui's Drawer pattern (vaul is the underlying engine):

```tsx
import { Drawer } from 'vaul';

<Drawer.Root>
  <Drawer.Trigger asChild>
    <button>Log Dose</button>
  </Drawer.Trigger>
  <Drawer.Portal>
    <Drawer.Overlay className="fixed inset-0 bg-black/40" />
    <Drawer.Content className="fixed bottom-0 left-0 right-0 rounded-t-2xl bg-zinc-900 p-4">
      {/* form with inputMode="decimal" input */}
    </Drawer.Content>
  </Drawer.Portal>
</Drawer.Root>
```

**iOS keyboard caveat:** Vaul issue #619 documents that when an `<input>` inside the drawer gains focus on iOS, the drawer can shoot upward. The project must either: (a) set `document.documentElement.style.setProperty('--keyboard-height', ...)` via `visualViewport` resize listener, or (b) use `Drawer.Content` with `style={{ paddingBottom: 'env(keyboard-inset-height, 0px)' }}` after iOS 15.4+. This is a known limitation of iOS Safari's position-fixed behavior — not a vaul bug per se. See pitfalls file.

### lucide-react — Icons Only Nav

Import only what you use — tree-shaking handles the rest:

```tsx
import { Pill, Activity, CalendarDays, LineChart, Settings2 } from 'lucide-react';
```

Pass `size={22}` and `strokeWidth={1.75}` for nav bar icons to maintain legibility at smaller touch targets.

### Gradient Slider

No library. The full implementation is approximately 20 lines of TSX + CSS:

```tsx
function MoodSlider({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const pct = `${value * 100}%`;
  const trackStyle = {
    background: `linear-gradient(to right,
      hsl(0,80%,50%) 0%,
      hsl(60,80%,50%) 50%,
      hsl(120,65%,40%) 100%)`
  };
  return (
    <input
      type="range"
      min={0} max={1} step={0.01}
      value={value}
      onChange={e => onChange(Number(e.target.value))}
      className="w-full appearance-none h-3 rounded-full
        [&::-webkit-slider-runnable-track]:rounded-full
        [&::-webkit-slider-thumb]:appearance-none
        [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5
        [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white
        [&::-webkit-slider-thumb]:shadow-md"
      style={trackStyle}
    />
  );
}
```

The `appearance-none` on both the input and the thumb pseudo-element is mandatory for cross-browser custom styling. Firefox requires `[&::-moz-range-track]` and `[&::-moz-range-thumb]` variants.

### Recharts Taper Plan Chart

Use existing Recharts — no additions needed. In `ComposedChart`, build a single merged data array where each point has both `actual` (null for future dates) and `planned` (calculated from taper schedule):

```tsx
<ComposedChart data={mergedData}>
  <Line dataKey="actual" stroke="#14b8a6" dot={false} connectNulls={false} />
  <Line dataKey="planned" stroke="#6b7280" strokeDasharray="4 2" dot={false} />
  <ReferenceLine x={todayLabel} stroke="#ffffff30" label="Today" />
</ComposedChart>
```

---

## Alternatives Considered

| Recommended | Alternative | Why Not |
|-------------|-------------|---------|
| `vaul` | Rolling custom drawer (CSS + framer-motion) | Gesture dismiss, snap points, accessibility (focus trap, aria-dialog), and iOS keyboard avoidance are all solved in vaul. Hand-rolling these correctly takes days and introduces subtle iOS bugs. |
| `vaul` | `@radix-ui/react-dialog` with slide animation | Radix Dialog doesn't provide drag-to-dismiss gesture or snap points. vaul wraps Radix Dialog and adds exactly these primitives. |
| `vaul` | MUI Drawer / shadcn Sheet | MUI requires adopting MUI's theme system — incompatible with the project's Tailwind-only approach. shadcn Sheet is built on vaul indirectly; using vaul directly avoids the extra abstraction layer. |
| `lucide-react` | `react-icons` | react-icons bundles multiple icon families in one package. Tree-shaking works but import paths are less ergonomic (`react-icons/fi` etc). lucide has a more consistent visual style and is the de facto standard for Tailwind/shadcn projects. |
| `lucide-react` | heroicons | heroicons is excellent but has fewer icons. lucide's `pill` icon directly represents dose logging; heroicons has no equivalent without using a less-obvious metaphor. |
| CSS gradient slider | `react-range` | react-range (npm: react-range) provides `getTrackBackground` which computes the gradient fill for you. Useful for multi-thumb sliders. This project needs a single-thumb slider with a static gradient — the complexity doesn't justify adding a dependency. |
| CSS gradient slider | `@radix-ui/react-slider` | Radix Slider handles accessibility and keyboard navigation well. Worth considering if the slider becomes more complex. For a simple 0-1 mood slider with a custom visual track, native `<input type="range">` is sufficient and has zero bundle cost. |
| Recharts ComposedChart | `react-vis` / `visx` | Both are heavier than Recharts and would add a second charting library. The project already uses Recharts; ComposedChart is part of the existing installation. |

---

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| `react-spring` / `framer-motion` for drawer | Adds 30–50KB to bundle for gesture physics that vaul already provides internally. | `vaul` (handles its own animation) |
| `react-use-gesture` standalone | Only makes sense paired with a renderer like framer-motion. For a bottom drawer, vaul already handles drag detection. | `vaul` |
| `react-number-format` for dose input | Overkill for a simple decimal input. The app needs `inputMode="decimal"` + `pattern="[0-9]*\.?[0-9]*"` for iOS numeric keyboard — that's it. | Native `<input inputMode="decimal">` |
| `@heroicons/react` | Fewer icons; `pill` metaphor for dose logging not available. | `lucide-react` |
| Separate slider library for mood | Every slider library adds dependencies and opinionated DOM structure. A 20-line CSS solution is more maintainable and has zero compatibility risk with Tailwind v4. | Native `<input type="range">` + CSS |

---

## Stack Patterns by Variant

**For the dose drawer:**
- Use `vaul` `Drawer.Root` with `shouldScaleBackground={false}` — prevents the background page from scaling down (inappropriate for a health tracker)
- Set `snapPoints={[1]}` for full-height sheet on keyboard open
- Trigger via a large bottom FAB, not via nav

**For the craving drawer:**
- Same `vaul` pattern but shallower default height (no keyboard needed — intensity slider only)
- Omit `snapPoints` so the drawer settles at content height

**For the gradient mood slider:**
- Store as a normalized `number` (0–1) in Dexie — never as a string or HSL value
- Render the color for display by computing `hsl(${value * 120}, 75%, 45%)` at read time

**For the taper plan chart:**
- Generate the planned series data from the taper settings record at query time
- Pass `null` for `actual` values on future dates so the line terminates at today
- Style the planned line as dashed gray to visually distinguish from actual teal

---

## Version Compatibility

| Package | Compatible With | Notes |
|---------|-----------------|-------|
| `vaul ^1.1.2` | React 19.x | React 19 added to peer deps in v1.1.1; v1.1.2 patch confirmed peer dep fix. No `--legacy-peer-deps` needed. |
| `lucide-react ^0.577.0` | React 19.x, Next.js 16 | Pure ES module exports; tree-shaken by Next.js bundler automatically. No peer dep issues. |
| `vaul ^1.1.2` | `@radix-ui/react-dialog` | vaul depends on Radix Dialog internally; if other Radix primitives are added later, ensure they share the same `@radix-ui` version range |

---

## Sources

- [vaul GitHub releases](https://github.com/emilkowalski/vaul/releases) — v1.1.2 confirmed latest; React 19 peer dep added in v1.1.1 (HIGH confidence)
- [vaul issue #619](https://github.com/emilkowalski/vaul/issues/619) — iOS keyboard elevation bug documented (HIGH confidence)
- [vaul issue #216](https://github.com/emilkowalski/vaul/issues/216) — drawer jump on input focus documented (HIGH confidence)
- [lucide-react npm](https://www.npmjs.com/package/lucide-react) — v0.577.0 confirmed latest, 10,675 dependents (HIGH confidence)
- [lucide.dev guide](https://lucide.dev/guide/packages/lucide-react) — ES module tree-shaking confirmed (HIGH confidence)
- [MDN ::-moz-range-track](https://developer.mozilla.org/en-US/docs/Web/CSS/::-moz-range-track) — cross-browser pseudo-element reference (HIGH confidence)
- [Tailwind CSS discussion #8748](https://github.com/tailwindlabs/tailwindcss/discussions/8748) — arbitrary value approach for range slider pseudo-elements confirmed (MEDIUM confidence)
- [Recharts ComposedChart API](https://recharts.github.io/en-US/api/ComposedChart/) — multi-series overlay confirmed (HIGH confidence)
- [HTML inputmode spec](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/inputmode) — `decimal` value for numeric keyboard (HIGH confidence)

---

*Stack research for: Taper v1.1 — bottom drawer, gradient slider, icons nav, taper chart*
*Researched: 2026-03-10*
