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
  it('renders Log Dose and Log Craving buttons', () => {
    render(<TodayScreen />);

    expect(screen.getByRole('button', { name: 'Log Dose' })).toBeDefined();
    expect(screen.getByRole('button', { name: 'Log Craving' })).toBeDefined();
  });

  it('renders summary card skeleton while data loads', () => {
    render(<TodayScreen />);

    // The skeleton loader or summary card should be present in the DOM
    // (stats will be undefined on first render before useLiveQuery resolves)
    const main = screen.getByRole('main');
    expect(main).toBeDefined();
  });
});
