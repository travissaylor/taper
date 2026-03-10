# Technology Stack

**Analysis Date:** 2026-03-09

## Languages

**Primary:**
- TypeScript 5.9.3 - Application code and configuration
- JavaScript (ES2017 target) - Runtime execution

**Secondary:**
- JSX/TSX - React component syntax integrated with TypeScript

## Runtime

**Environment:**
- Node.js (no specific version locked via .nvmrc, defaults to engine requirements from Next.js)

**Package Manager:**
- pnpm (6.0 lockfile format)
- Lockfile: `pnpm-lock.yaml` (present)

## Frameworks

**Core:**
- Next.js 16.1.6 - Full-stack React framework with file-based routing, API routes, and server components
- React 19.2.3 - UI component library
- React DOM 19.2.3 - React rendering for web

**Styling:**
- Tailwind CSS 4.2.1 - Utility-first CSS framework
- PostCSS 4.x (via @tailwindcss/postcss 4.2.1) - CSS transformation pipeline

**Linting & Code Quality:**
- ESLint 9.39.4 - JavaScript/TypeScript linting
- eslint-config-next 16.1.6 - Next.js-specific ESLint configuration with Core Web Vitals and TypeScript support

## Key Dependencies

**Critical:**
- next 16.1.6 - Why it matters: Core framework providing routing, server components, image optimization, and deployment integrations
- react 19.2.3 - Why it matters: Foundation for all UI components and reactive state management
- react-dom 19.2.3 - Why it matters: Enables React rendering to DOM

**Infrastructure:**
- @tailwindcss/postcss 4.2.1 - Tailwind CSS PostCSS integration
- typescript 5.9.3 - Static type checking and ES2017+ transpilation

**Development:**
- @types/node 20.19.37 - TypeScript definitions for Node.js APIs
- @types/react 19.2.14 - TypeScript definitions for React
- @types/react-dom 19.2.3 - TypeScript definitions for React DOM

## Configuration

**Environment:**
- No `.env` files required for basic functionality (no secret management configured)
- `.env*` files ignored by git (see `.gitignore`)
- Configuration approach: Environment-agnostic by default

**Build:**
- `next.config.ts` - Next.js build configuration (currently empty/minimal)
- `tsconfig.json` - TypeScript compiler options with path aliases (`@/*` → `./src/*`)
- `postcss.config.mjs` - PostCSS configuration for Tailwind CSS
- `eslint.config.mjs` - ESLint flat config format with Next.js and TypeScript rules

## Platform Requirements

**Development:**
- Node.js (required by Next.js 16.1.6, typically ^18.17.0 or ^20.x)
- pnpm package manager
- Unix-like shell recommended (ESLint config uses .mjs)

**Production:**
- Node.js runtime (same version requirements as development)
- Deployment target: Vercel (inferred from README and template scaffolding, but not enforced)
- Next.js standalone deployment supported via `next build` → `next start`

---

*Stack analysis: 2026-03-09*
