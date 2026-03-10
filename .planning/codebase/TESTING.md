# Testing Patterns

**Analysis Date:** 2026-03-09

## Test Framework

**Runner:**
- Not configured - No testing framework currently installed
- Jest or Vitest not in dependencies

**Assertion Library:**
- Not detected

**Run Commands:**
```bash
npm run dev       # Development server with hot reload
npm run build     # Production build
npm run start     # Production server
npm run lint      # ESLint checks only (no tests)
```

**Current Status:**
The codebase does not have a testing setup configured. Testing framework and infrastructure must be added to enable unit, integration, or E2E testing.

## Recommended Testing Setup

### Option 1: Jest (Traditional)

**Installation:**
```bash
npm install --save-dev jest @testing-library/react @testing-library/jest-dom ts-jest jest-environment-jsdom
```

**Configuration file:** `jest.config.ts`
```typescript
import type { Config } from "jest";
import nextJest from "next/jest.js";

const createJestConfig = nextJest({
  // Provide the path to your Next.js app to load next.config.js and .env files in your test environment
  dir: "./",
});

// Add any custom config to be passed to Jest
const config: Config = {
  coverageProvider: "v8",
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
};

// createJestConfig is exported this way to ensure that next/jest can load the Next.js config which is async
export default createJestConfig(config);
```

### Option 2: Vitest (Faster, Vite-based)

**Installation:**
```bash
npm install --save-dev vitest @vitest/ui @testing-library/react jsdom
```

**Configuration file:** `vitest.config.ts`

## Test File Organization

**Location:**
- Co-located with source files using `__tests__` directories OR
- Parallel directory structure: `src/` → `tests/src/`
- Recommended: Co-located `__tests__` for easier maintenance

**Naming:**
- Test files: `[component-name].test.tsx` or `[component-name].spec.tsx`
- Example: `page.test.tsx` for testing `page.tsx`

**Structure:**
```
src/
├── app/
│   ├── page.tsx
│   ├── page.test.tsx
│   ├── layout.tsx
│   └── layout.test.tsx
└── components/
    ├── Button.tsx
    ├── Button.test.tsx
    ├── Card.tsx
    └── Card.test.tsx
```

## Test Structure

**Suite Organization (recommended for Next.js):**
```typescript
import { render, screen } from '@testing-library/react';
import Home from '@/app/page';

describe('Home Page', () => {
  it('renders the main heading', () => {
    render(<Home />);
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toBeInTheDocument();
  });

  it('displays a deployment link', () => {
    render(<Home />);
    const link = screen.getByRole('link', { name: /Deploy Now/i });
    expect(link).toBeInTheDocument();
  });
});
```

**Patterns:**
- Setup: Use `beforeEach` for common test data or mock setup
- Teardown: Use `afterEach` for cleanup (React Testing Library handles this automatically)
- Assertion: Use `expect()` with matchers from testing library

## Mocking

**Framework:** When testing framework is installed, use:
- Jest: `jest.mock()` for module mocking
- Testing Library: `jest.mock()` with Jest or similar for other frameworks

**Patterns (when framework is added):**
```typescript
// Mock Next.js Image component
jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: any) => {
    // eslint-disable-next-line jsx-a11y/alt-text
    return <img {...props} />;
  },
}));

// Mock Next.js router
jest.mock('next/router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    pathname: '/',
  }),
}));
```

**What to Mock:**
- External API calls and HTTP requests
- Next.js specific modules (Image, router, navigation)
- Third-party SDK integrations
- Browser-only APIs in tests

**What NOT to Mock:**
- React or React Testing Library components
- Component behavior that tests integration
- CSS or styling (let browser compute it)
- User interactions (use `userEvent` from Testing Library)

## Fixtures and Factories

**Test Data:**
When adding tests, create factory functions for common test data:

```typescript
// factories.ts
export const createTestUser = (overrides = {}) => ({
  id: '1',
  name: 'Test User',
  email: 'test@example.com',
  ...overrides,
});

// In test file:
const user = createTestUser({ email: 'custom@example.com' });
```

**Location:**
- `src/__testUtils__/factories.ts` - Test data factories
- `src/__testUtils__/mocks.ts` - Common mocks
- `src/__testUtils__/fixtures/` - Static test data files

## Coverage

**Requirements:** Not enforced
- Can configure coverage thresholds once testing is set up
- Common targets: 80% line coverage minimum

**View Coverage:**
```bash
npm test -- --coverage
```

## Test Types

**Unit Tests:**
- Scope: Individual components or utilities
- Approach: Test props, state changes, event handlers
- Tool: React Testing Library with Jest/Vitest
- Example: Test that `<Home />` renders without errors

**Integration Tests:**
- Scope: Multiple components working together
- Approach: Test user workflows across component boundaries
- Tool: React Testing Library with Jest/Vitest
- Example: Test complete form submission flow

**E2E Tests:**
- Framework: Not currently configured
- When needed: Add Playwright or Cypress
- Use cases: Full user journeys, authentication flows, critical paths

## Common Patterns (When Framework Added)

**Async Testing:**
```typescript
it('loads and displays data', async () => {
  render(<Component />);
  const element = await screen.findByText('Loaded');
  expect(element).toBeInTheDocument();
});
```

**Error Testing:**
```typescript
it('handles errors gracefully', () => {
  // Mock fetch to return error
  global.fetch = jest.fn(() =>
    Promise.reject(new Error('Network error'))
  );

  render(<Component />);
  expect(screen.getByText(/error/i)).toBeInTheDocument();
});
```

**Server Component Testing (Next.js):**
```typescript
// For Server Components, test the output rendered on server
import { render } from '@testing-library/react';
import ServerComponent from '@/app/server-component';

it('renders server component', async () => {
  const { container } = render(await ServerComponent());
  expect(container).toBeTruthy();
});
```

## Implementation Steps

1. Install testing framework and dependencies (Jest or Vitest recommended)
2. Create configuration file (`jest.config.ts` or `vitest.config.ts`)
3. Add `test` script to `package.json`
4. Add `npm run test:watch` for development
5. Create sample test files in `src/__tests__` or co-located
6. Configure CI/CD to run tests on push (GitHub Actions)

---

*Testing analysis: 2026-03-09*
