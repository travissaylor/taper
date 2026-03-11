import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { DoseModal } from './DoseModal';
import { db } from '@/lib/db';
import { usePreferences } from '@/lib/store';

// Reset Zustand state between tests
beforeEach(() => {
  usePreferences.setState({
    unit: 'grams',
    capsuleWeight: 0.5,
  });
});

// Clean up Dexie between tests
beforeEach(async () => {
  await db.doses.clear();
});

const noop = () => {};

describe('DoseModal', () => {
  it('renders native text input and amount display', () => {
    render(<DoseModal onClose={noop} onLogCraving={noop} />);

    expect(screen.getByRole('textbox', { name: 'Amount' })).toBeDefined();
    expect(screen.getByRole('button', { name: 'Log dose' })).toBeDefined();
  });

  it('confirm button disabled when input empty', () => {
    render(<DoseModal onClose={noop} onLogCraving={noop} />);
    const confirmButton = screen.getByRole('button', { name: 'Log dose' });
    expect((confirmButton as HTMLButtonElement).disabled).toBe(true);
  });

  it('saves dose to Dexie on confirm', async () => {
    render(<DoseModal onClose={noop} onLogCraving={noop} />);

    const input = screen.getByRole('textbox', { name: 'Amount' });
    fireEvent.change(input, { target: { value: '4.5' } });
    fireEvent.click(screen.getByRole('button', { name: 'Log dose' }));

    await waitFor(async () => {
      const doses = await db.doses.toArray();
      expect(doses).toHaveLength(1);
      expect(doses[0].amount).toBe(4.5);
    });
  });

  it('reads unit from preferences — shows caps label when capsules selected', () => {
    usePreferences.setState({ unit: 'capsules' });
    render(<DoseModal onClose={noop} onLogCraving={noop} />);

    expect(screen.getByText('caps')).toBeDefined();
  });

  it('dose timestamp is set to approximately now', async () => {
    const before = Date.now();
    render(<DoseModal onClose={noop} onLogCraving={noop} />);

    const input = screen.getByRole('textbox', { name: 'Amount' });
    fireEvent.change(input, { target: { value: '1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Log dose' }));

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

    const input = screen.getByRole('textbox', { name: 'Amount' });
    fireEvent.change(input, { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Log dose' }));

    await waitFor(async () => {
      const doses = await db.doses.toArray();
      expect(doses).toHaveLength(1);
      expect(doses[0].mood).toBeUndefined();
    });
  });

  it('shows confirmation toast after save', async () => {
    render(<DoseModal onClose={noop} onLogCraving={noop} />);

    const input = screen.getByRole('textbox', { name: 'Amount' });
    fireEvent.change(input, { target: { value: '3' } });
    fireEvent.click(screen.getByRole('button', { name: 'Log dose' }));

    await waitFor(() => {
      expect(screen.getByText(/Logged/)).toBeDefined();
    });
  });

  it('filters non-numeric characters from input', () => {
    render(<DoseModal onClose={noop} onLogCraving={noop} />);

    const input = screen.getByRole('textbox', { name: 'Amount' }) as HTMLInputElement;
    fireEvent.change(input, { target: { value: '3.5abc' } });
    expect(input.value).toBe('3.5');
  });

  it('prevents multiple decimal points in input', () => {
    render(<DoseModal onClose={noop} onLogCraving={noop} />);

    const input = screen.getByRole('textbox', { name: 'Amount' }) as HTMLInputElement;
    fireEvent.change(input, { target: { value: '3.5.2' } });
    // sanitizeDecimalInput keeps first dot, removes subsequent ones
    expect(input.value).not.toMatch(/\.\d+\./);
  });
});
