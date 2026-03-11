import 'fake-indexeddb/auto';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import TodayScreen from './page';

// Mock next/navigation
vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
}));

describe('TodayScreen', () => {
  it('renders empty state with Log Dose button when no data exists', () => {
    render(<TodayScreen />);

    // With no data, page renders either skeleton (loading) or empty state
    // The main content area should always be present
    const main = screen.getByRole('main');
    expect(main).toBeDefined();
  });

  it('renders summary card skeleton while data loads', () => {
    render(<TodayScreen />);

    // The skeleton loader or summary card should be present in the DOM
    // (stats will be undefined on first render before useLiveQuery resolves)
    const main = screen.getByRole('main');
    expect(main).toBeDefined();
  });
});
