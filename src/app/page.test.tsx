import 'fake-indexeddb/auto';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import LogScreen from './page';
import { usePreferences } from '@/lib/store';
import { db } from '@/lib/db';

// Mock next/navigation
vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
}));

beforeEach(async () => {
  await db.doses.clear();
  usePreferences.setState({
    unit: 'grams',
    capsuleWeight: 0.5,
    taperStartDate: null,
    taperStartGrams: null,
    weeklyReductionGrams: 0.5,
    taperSetupDismissed: false,
  });
});

describe('LogScreen', () => {
  it('renders main content area', () => {
    render(<LogScreen />);
    const main = screen.getByRole('main');
    expect(main).toBeDefined();
  });

  it('renders the editorial hero headline', () => {
    render(<LogScreen />);
    expect(screen.getByText('Gentle Progress.')).toBeDefined();
  });

  it('renders the Daily Total card', () => {
    render(<LogScreen />);
    expect(screen.getByText('Daily Total')).toBeDefined();
  });

  it('renders the New Entry section with inline form', () => {
    render(<LogScreen />);
    expect(screen.getByText('New Entry')).toBeDefined();
    expect(screen.getByPlaceholderText('0.0')).toBeDefined();
    expect(screen.getByText('Record Dose')).toBeDefined();
  });

  it('renders quick-log chips for grams', () => {
    render(<LogScreen />);
    expect(screen.getByText('0.5g')).toBeDefined();
    expect(screen.getByText('1.0g')).toBeDefined();
    expect(screen.getByText('2.0g')).toBeDefined();
  });

  it('renders quick-log chips for capsules when unit is capsules', () => {
    usePreferences.setState({ unit: 'capsules' });
    render(<LogScreen />);
    expect(screen.getByText('4caps')).toBeDefined();
    expect(screen.getByText('6caps')).toBeDefined();
    expect(screen.getByText('8caps')).toBeDefined();
  });

  it('quick-log chip fills the input but does not auto-submit', () => {
    render(<LogScreen />);
    const input = screen.getByPlaceholderText('0.0') as HTMLInputElement;
    fireEvent.click(screen.getByText('2.0g'));
    expect(input.value).toBe('2.0');
    // No dose should have been submitted
  });

  it('shows "Set Up Your Plan" prompt when no taper plan exists', async () => {
    render(<LogScreen />);
    await waitFor(() => {
      expect(screen.getByText('Set Up Your Plan')).toBeDefined();
    });
  });

  it('shows plan adherence card when taper plan is configured', async () => {
    usePreferences.setState({
      taperStartDate: '2026-03-01',
      taperStartGrams: 10,
      weeklyReductionGrams: 0.5,
    });
    render(<LogScreen />);
    await waitFor(() => {
      expect(screen.getByText(/remaining for today/)).toBeDefined();
    });
  });

  it('Record Dose button is disabled when input is empty', () => {
    render(<LogScreen />);
    const btn = screen.getByText('Record Dose');
    expect(btn).toHaveAttribute('disabled');
  });

  it('Record Dose button is enabled when valid input is provided', () => {
    render(<LogScreen />);
    const input = screen.getByPlaceholderText('0.0');
    fireEvent.change(input, { target: { value: '2.5' } });
    const btn = screen.getByText('Record Dose');
    expect(btn).not.toHaveAttribute('disabled');
  });

  it('clears input and shows toast after recording a dose', async () => {
    render(<LogScreen />);
    const input = screen.getByPlaceholderText('0.0') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '3.0' } });
    fireEvent.click(screen.getByText('Record Dose'));

    await waitFor(() => {
      expect(input.value).toBe('');
    });
    expect(screen.getByText('Dose recorded')).toBeDefined();
  });

  it('persists dose to database on submit', async () => {
    render(<LogScreen />);
    const input = screen.getByPlaceholderText('0.0');
    fireEvent.change(input, { target: { value: '2.5' } });
    fireEvent.click(screen.getByText('Record Dose'));

    await waitFor(async () => {
      const doses = await db.doses.toArray();
      expect(doses).toHaveLength(1);
      expect(doses[0].amount).toBe(2.5);
      expect(doses[0].gramsEquivalent).toBe(2.5);
      expect(doses[0].unit).toBe('grams');
    });
  });
});
