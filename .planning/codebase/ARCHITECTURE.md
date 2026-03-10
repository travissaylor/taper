# Architecture

**Analysis Date:** 2026-03-09

## Pattern Overview

**Overall:** Next.js App Router (React Server Components with Client Components)

**Key Characteristics:**
- File-based routing using Next.js app directory convention
- React 19 with TypeScript for type safety
- CSS-first styling with Tailwind CSS v4 and PostCSS
- Server Components by default with opt-in Client Components via `"use client"`
- Static site generation for optimal performance

## Layers

**Entry Layer (App Router):**
- Purpose: Route resolution and page rendering via the app directory structure
- Location: `src/app/`
- Contains: Route handlers, layout definitions, page components
- Depends on: React, Next.js runtime, global styles
- Used by: Browser/HTTP requests

**Layout Layer (Root & Page Layouts):**
- Purpose: Provide consistent document structure and metadata
- Location: `src/app/layout.tsx`
- Contains: HTML document structure, font configuration, metadata setup
- Depends on: Next.js font utilities, React
- Used by: All pages under the layout scope

**Page Components:**
- Purpose: Render user-visible content for specific routes
- Location: `src/app/page.tsx` (root page)
- Contains: React components with JSX, styling classes, interactive elements
- Depends on: Next.js Image component, Tailwind CSS utilities
- Used by: Route resolution layer

**Styling Layer:**
- Purpose: Define visual presentation with modern CSS and Tailwind utilities
- Location: `src/app/globals.css`
- Contains: CSS custom properties (CSS variables), Tailwind directives, theme configuration
- Depends on: Tailwind CSS v4, PostCSS
- Used by: All components for visual styling

## Data Flow

**Page Load Flow:**

1. Browser requests route (e.g., `/`)
2. Next.js App Router matches route to file structure
3. `src/app/layout.tsx` renders root layout (HTML document, fonts)
4. `src/app/page.tsx` renders page component (specific page content)
5. Tailwind CSS classes from `globals.css` apply styling
6. Browser renders final HTML/CSS/JS to user

**State Management:**

- No global state management library detected
- Component-level state via React hooks (useState expected when needed)
- Metadata passed via Next.js Metadata API (type: `Metadata` in `layout.tsx`)
- Font configuration loaded once at layout level (Geist Sans, Geist Mono)

## Key Abstractions

**Root Layout:**
- Purpose: Wraps all pages with consistent HTML structure and metadata
- Examples: `src/app/layout.tsx`
- Pattern: React functional component with Metadata export, receives `children` prop

**Page Component:**
- Purpose: Renders specific route content
- Examples: `src/app/page.tsx`
- Pattern: React functional component as default export, no data fetching visible

**Next.js Image Component:**
- Purpose: Optimized image rendering with automatic optimization and responsive loading
- Examples: `<Image>` in `src/app/page.tsx`
- Pattern: Declarative component with `src`, `alt`, `width`, `height`, optional `priority` prop

**Tailwind CSS Utility Classes:**
- Purpose: Style components without writing separate CSS
- Examples: `flex`, `min-h-screen`, `items-center`, `bg-zinc-50`, `dark:bg-black`
- Pattern: Responsive prefixes (`sm:`, `md:`), dark mode support (`dark:`), spacing utilities

## Entry Points

**Root Page:**
- Location: `src/app/page.tsx`
- Triggers: Browser request to `/` route
- Responsibilities: Render home page with introductory content, external links

**Root Layout:**
- Location: `src/app/layout.tsx`
- Triggers: Page rendering (wraps all pages)
- Responsibilities: Set metadata, load fonts, render HTML document shell, include children

**Build/Dev Entry:**
- Location: `next.config.ts`
- Triggers: `npm run dev`, `npm run build`, `npm run start`
- Responsibilities: Next.js configuration for development and production

## Error Handling

**Strategy:** Not explicitly configured; relies on Next.js built-in error handling

**Patterns:**
- No custom error boundaries visible in current implementation
- No try-catch blocks visible in components
- Type safety via TypeScript strict mode for compile-time prevention

## Cross-Cutting Concerns

**Logging:** No logging framework detected; console usage expected for development

**Validation:** TypeScript strict type checking provides compile-time validation via `tsconfig.json` strict mode

**Authentication:** Not implemented; no auth provider or middleware detected

**Styling:**
- Global styles via `src/app/globals.css` (Tailwind + CSS variables)
- Component-level styles via Tailwind utility classes
- Dark mode support via CSS variables and Tailwind dark: prefix
- PostCSS processing via `postcss.config.mjs`

---

*Architecture analysis: 2026-03-09*
