# Codebase Structure

**Analysis Date:** 2026-03-09

## Directory Layout

```
taper/
├── .git/              # Git version control
├── .next/             # Next.js build output (generated, not committed)
├── .planning/         # GSD planning documents
├── node_modules/      # Package dependencies (not committed)
├── public/            # Static assets served directly
│   ├── file.svg
│   ├── globe.svg
│   ├── next.svg
│   └── vercel.svg
├── src/               # Source code
│   └── app/           # Next.js app directory (pages, layouts, routes)
│       ├── favicon.ico
│       ├── globals.css
│       ├── layout.tsx
│       └── page.tsx
├── .gitignore         # Git ignore patterns
├── .env               # Environment variables (not committed)
├── eslint.config.mjs  # ESLint configuration (v9 flat config)
├── next-env.d.ts      # Next.js TypeScript declarations (generated)
├── next.config.ts     # Next.js configuration
├── package.json       # NPM package definition
├── postcss.config.mjs # PostCSS configuration for Tailwind
├── pnpm-lock.yaml     # Dependency lock file
└── tsconfig.json      # TypeScript configuration
```

## Directory Purposes

**src/:**
- Purpose: All source code for the application
- Contains: React components, styling, layouts
- Key files: `app/layout.tsx`, `app/page.tsx`, `app/globals.css`

**src/app/:**
- Purpose: Next.js App Router directory; defines routes and layouts
- Contains: Page components, layout wrappers, route-level styling
- Key files: `layout.tsx` (root layout), `page.tsx` (root page), `globals.css` (global styles)

**public/:**
- Purpose: Static assets served directly by Next.js without processing
- Contains: SVG files, icons, images
- Key files: `next.svg`, `vercel.svg` (branding assets)

**.planning/:**
- Purpose: GSD (Get Stuff Done) planning and documentation
- Contains: Architecture analysis, planning documents, codebase maps
- Key files: `.planning/codebase/` (this document and others)

**.next/:**
- Purpose: Next.js build artifacts (generated during build/dev)
- Generated: Yes
- Committed: No

## Key File Locations

**Entry Points:**
- `src/app/page.tsx`: Home page component (root route `/`)
- `src/app/layout.tsx`: Root layout wrapping all pages
- `next.config.ts`: Next.js build configuration
- `package.json`: Project scripts and dependencies

**Configuration:**
- `tsconfig.json`: TypeScript compiler options, path aliases (`@/*` → `src/*`)
- `next.config.ts`: Next.js framework configuration
- `postcss.config.mjs`: PostCSS and Tailwind CSS pipeline
- `eslint.config.mjs`: ESLint linting rules (v9 flat config format)

**Core Logic:**
- `src/app/layout.tsx`: Document structure, font loading, metadata
- `src/app/page.tsx`: Home page content and UI
- `src/app/globals.css`: Global styling with Tailwind and CSS variables

**Testing:**
- Not implemented; no test files detected

## Naming Conventions

**Files:**
- Layout files: `layout.tsx` (Next.js convention)
- Page files: `page.tsx` (Next.js convention)
- Global styles: `globals.css` (per create-next-app template)
- Configuration: `[framework].config.[js|ts|mjs]` (standard convention)

**Directories:**
- App router: `app/` (Next.js convention)
- Source code: `src/` (encapsulation convention)
- Static assets: `public/` (Next.js convention)
- Node packages: `node_modules/` (npm convention)

**Components:**
- Default exports as React functional components
- Files named with `.tsx` extension (TypeScript + JSX)
- PascalCase component names (e.g., `RootLayout`, `Home`)

## Where to Add New Code

**New Feature/Page:**
- Primary code: `src/app/[feature]/page.tsx` (create new directory in app)
- Layout: `src/app/[feature]/layout.tsx` (if unique styling/structure needed)
- Styling: Add Tailwind classes directly to components or create feature-specific CSS

**New Component/Module:**
- **If reusable:** Create `src/components/` directory with subdirectories per component category
  - Example: `src/components/Button/Button.tsx`
- **If page-specific:** Place directly in route directory as component file
  - Example: `src/app/dashboard/DashboardContent.tsx`

**Utilities/Helpers:**
- Shared helpers: `src/lib/` or `src/utils/` directory
- Example: `src/lib/formatting.ts`, `src/utils/helpers.ts`

**Styles:**
- Global styles: `src/app/globals.css` (already exists)
- Component styles: Use Tailwind utility classes inline
- New CSS files: Place in directory structure matching components (e.g., `src/components/Button/styles.css`)

**Configuration:**
- Framework config: Root level (e.g., `tsconfig.json`, `next.config.ts`)
- Environment variables: `.env.local` (for local development), `.env` (template for required vars)

## Special Directories

**node_modules/:**
- Purpose: Package dependencies (pnpm)
- Generated: Yes (via pnpm install)
- Committed: No

**.next/:**
- Purpose: Next.js build output and type generation
- Generated: Yes (via next build or next dev)
- Committed: No

**.git/:**
- Purpose: Git version control history
- Generated: Yes (via git init)
- Committed: No

**.planning/:**
- Purpose: GSD orchestrator planning and codebase analysis
- Generated: Partially (structure created, content written by GSD agents)
- Committed: Yes

## Import Path Aliases

**@/* → src/***

TypeScript `tsconfig.json` defines path alias:
```
"paths": {
  "@/*": ["./src/*"]
}
```

**Usage:**
- `import Button from "@/components/Button"` resolves to `src/components/Button`
- `import { helper } from "@/lib/helpers"` resolves to `src/lib/helpers`

Prefer using `@/` alias for imports to avoid relative path complexity.

---

*Structure analysis: 2026-03-09*
