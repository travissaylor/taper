# Coding Conventions

**Analysis Date:** 2026-03-09

## Naming Patterns

**Files:**
- React components: PascalCase (e.g., `page.tsx`, `layout.tsx`)
- Configuration files: kebab-case with extensions (e.g., `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`)

**Functions:**
- React components and exported functions: PascalCase (e.g., `RootLayout`, `Home`)
- Helper functions: camelCase (e.g., `geistSans`, `geistMono`)

**Variables:**
- Constants (font variables, configuration objects): camelCase (e.g., `geistSans`, `geistMono`, `nextConfig`, `config`)
- Object properties: camelCase (e.g., `variable`, `subsets`, `plugins`)

**Types:**
- Type imports use `type` keyword for type-only imports (e.g., `import type { Metadata } from "next"`)
- Type annotations on exports (e.g., `export const metadata: Metadata`)
- Component prop types: Inline with `Readonly` utility for immutability (e.g., `Readonly<{ children: React.ReactNode }>`)

## Code Style

**Formatting:**
- Prettier is configured via ESLint (no separate `.prettierrc` file needed)
- Default ESLint configuration inherited from `eslint-config-next`
- Auto-formatting on save is expected to be enforced by editor/IDE

**Linting:**
- ESLint version 9.x (flat config format)
- Configuration: `eslint.config.mjs`
- Rule sets:
  - `eslint-config-next/core-web-vitals` - Web Vitals and Next.js best practices
  - `eslint-config-next/typescript` - TypeScript-specific rules
- Custom ignores: `.next/`, `out/`, `build/`, `next-env.d.ts`

**Run Commands:**
```bash
npm run lint    # Run ESLint checks
```

## Import Organization

**Order:**
1. Third-party framework/library imports (e.g., `import type { ... } from "next"`, `import Image from "next/image"`)
2. Local imports (e.g., `import "./globals.css"`)
3. Type-only imports are marked explicitly with `import type`

**Path Aliases:**
- `@/*` resolves to `./src/*` (configured in `tsconfig.json`)
- Use path aliases for absolute imports in component tree

## Error Handling

**Patterns:**
- Not detected in current codebase (no explicit error handling patterns established)
- Follow Next.js conventions for error boundaries and error pages when implementing

## Logging

**Framework:** Not implemented
- Use standard `console` methods when needed
- No centralized logging framework currently in use

## Comments

**When to Comment:**
- Components should have clear, self-documenting code
- Comments should explain "why" not "what"
- JSDoc/TSDoc comments not currently required but may be added for public APIs

**JSDoc/TSDoc:**
- Not enforced
- Type annotations via TypeScript provide documentation
- Consider using JSDoc for complex component props

## Function Design

**Size:** Flexible, but keep functions focused on single responsibility
- Server Components and Client Components should be clearly separated

**Parameters:**
- Use destructuring for props (e.g., `{ children }` in RootLayout)
- Type component props with `Readonly` for immutability
- Use `type` imports for prop type definitions

**Return Values:**
- Server Components return JSX elements
- Type-safe return types via TypeScript compiler (`noEmit: true` in tsconfig)

## Module Design

**Exports:**
- Default exports for page and layout files in Next.js App Router
- Named exports for shared utilities (e.g., `export const metadata`)
- Type-only exports use `export type`

**Barrel Files:**
- Not yet implemented (early-stage project)
- Consider using barrel files in `src/` subdirectories as code grows

## TypeScript Configuration

**Compiler Options:**
- Target: ES2017
- Strict mode: Enabled (`"strict": true`)
- No emit: Enabled (Next.js handles compilation)
- Module resolution: `bundler`
- JSX: `react-jsx` (modern JSX transform)
- Path aliases configured for cleaner imports

**Type Safety:**
- All TypeScript files processed via Next.js compiler
- Type checking enforced at compile time
- `@types/node`, `@types/react`, `@types/react-dom` installed for type definitions

---

*Convention analysis: 2026-03-09*
