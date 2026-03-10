import 'fake-indexeddb/auto';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { DoseModal } from './DoseModal';
import { db } from '@/lib/db';
import { usePreferences } from '@/lib/store';

// Reset Zustand state between tests
beforeEach(() => {
  usePreferences.setState({
    unit: 'grams',
    capsuleWeight: 0.5,
    onboardingPhase: 'unit_setup',
  });
});

// Clean up Dexie between tests
beforeEach(async () => {
  await db.doses.clear();
});

const noop = () => {};

describe('DoseModal', () => {
  it('renders numpad buttons and amount display', () => {
    render(<DoseModal onClose={noop} onLogCraving={noop} />);

    // Digits 0-9
    for (const d of ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']) {
      expect(screen.getByRole('button', { name: d })).toBeDefined();
    }
    // Decimal
    expect(screen.getByRole('button', { name: '.' })).toBeDefined();
    // Backspace
    expect(screen.getByRole('button', { name: '←' })).toBeDefined();
  });

  it('accumulates digits on numpad press', () => {
    render(<DoseModal onClose={noop} onLogCraving={noop} />);

    fireEvent.click(screen.getByRole('button', { name: '4' }));
    fireEvent.click(screen.getByRole('button', { name: '5' }));

    expect(screen.getByText('45')).toBeDefined();
  });

  it('confirm button disabled when input empty', () => {
    render(<DoseModal onClose={noop} onLogCraving={noop} />);
    const confirmButton = screen.getByRole('button', { name: 'Confirm' });
    expect((confirmButton as HTMLButtonElement).disabled).toBe(true);
  });

  it('saves dose to Dexie on confirm', async () => {
    render(<DoseModal onClose={noop} onLogCraving={noop} />);

    fireEvent.click(screen.getByRole('button', { name: '4' }));
    fireEvent.click(screen.getByRole('button', { name: '.' }));
    fireEvent.click(screen.getByRole('button', { name: '5' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));

    await waitFor(async () => {
      const doses = await db.doses.toArray();
      expect(doses).toHaveLength(1);
      expect(doses[0].amount).toBe(4.5);
    });
  });

  it('reads unit from preferences — capsules toggle is active', () => {
    usePreferences.setState({ unit: 'capsules' });
    render(<DoseModal onClose={noop} onLogCraving={noop} />);

    const capsulesBtn = screen.getByRole('button', { name: 'Capsules' });
    expect(capsulesBtn.className).toContain('bg-green-600');
  });

  it('dose timestamp is set to approximately now', async () => {
    const before = Date.now();
    render(<DoseModal onClose={noop} onLogCraving={noop} />);

    fireEvent.click(screen.getByRole('button', { name: '1' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));

    await waitFor(async () => {
      const doses = await db.doses.toArray();
      expect(doses).toHaveLength(1);
      const saved = new Date(doses[0].timestamp).getTime();
      const after = Date.now();
      expect(saved).toBeGreaterThanOrEqual(before - 2000);
      expect(saved).toBeLessThanOrEqual(after + 2000);
    });
  });

  it('mood is optional — saves without mood when none selected', async () => {
    render(<DoseModal onClose={noop} onLogCraving={noop} />);

    fireEvent.click(screen.getByRole('button', { name: '2' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));

    await waitFor(async () => {
      const doses = await db.doses.toArray();
      expect(doses).toHaveLength(1);
      expect(doses[0].mood).toBeUndefined();
    });
  });

  it('shows confirmation toast after save', async () => {
    render(<DoseModal onClose={noop} onLogCraving={noop} />);

    fireEvent.click(screen.getByRole('button', { name: '3' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));

    await waitFor(() => {
      expect(screen.getByText(/Logged/)).toBeDefined();
    });
  });
});
