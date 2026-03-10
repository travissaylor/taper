import 'fake-indexeddb/auto';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { db } from '@/lib/db';
import { EntryEditForm } from './EntryEditForm';

beforeEach(async () => {
  await db.doses.clear();
  await db.cravings.clear();
});

describe('EntryEditForm', () => {
  it('renders dose edit fields (amount, time, mood)', async () => {
    const id = await db.doses.add({
      amount: 2.5,
      unit: 'grams',
      gramsEquivalent: 2.5,
      timestamp: new Date(2026, 2, 10, 9, 30).toISOString(),
      mood: 'okay',
    });
    const dose = (await db.doses.get(id))!;

    render(<EntryEditForm entry={dose} type="dose" onClose={() => {}} />);

    expect(screen.getByLabelText('amount')).toBeInTheDocument();
    expect(screen.getByLabelText('time')).toBeInTheDocument();
    expect(screen.getByLabelText('mood-rough')).toBeInTheDocument();
    expect(screen.getByLabelText('mood-okay')).toBeInTheDocument();
    expect(screen.getByLabelText('mood-good')).toBeInTheDocument();
  });

  it('saves edited dose amount to Dexie', async () => {
    const id = await db.doses.add({
      amount: 2.5,
      unit: 'grams',
      gramsEquivalent: 2.5,
      timestamp: new Date(2026, 2, 10, 9, 30).toISOString(),
    });
    const dose = (await db.doses.get(id))!;

    render(<EntryEditForm entry={dose} type="dose" onClose={() => {}} />);

    const amountInput = screen.getByLabelText('amount') as HTMLInputElement;
    fireEvent.change(amountInput, { target: { value: '3.0' } });

    await act(async () => {
      fireEvent.click(screen.getByText('Save'));
    });

    await waitFor(async () => {
      const updated = await db.doses.get(id);
      expect(updated?.amount).toBe(3.0);
    });
  });

  it('deletes dose from Dexie on confirm', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    const id = await db.doses.add({
      amount: 2.5,
      unit: 'grams',
      gramsEquivalent: 2.5,
      timestamp: new Date(2026, 2, 10, 9, 30).toISOString(),
    });
    const dose = (await db.doses.get(id))!;

    render(<EntryEditForm entry={dose} type="dose" onClose={() => {}} />);

    await act(async () => {
      fireEvent.click(screen.getByLabelText('delete'));
    });

    await waitFor(async () => {
      const result = await db.doses.get(id);
      expect(result).toBeUndefined();
    });

    vi.restoreAllMocks();
  });

  it('does not delete when confirmation cancelled', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);

    const id = await db.doses.add({
      amount: 2.5,
      unit: 'grams',
      gramsEquivalent: 2.5,
      timestamp: new Date(2026, 2, 10, 9, 30).toISOString(),
    });
    const dose = (await db.doses.get(id))!;

    render(<EntryEditForm entry={dose} type="dose" onClose={() => {}} />);

    await act(async () => {
      fireEvent.click(screen.getByLabelText('delete'));
    });

    // Dose should still exist
    const result = await db.doses.get(id);
    expect(result).toBeDefined();
    expect(result?.amount).toBe(2.5);

    vi.restoreAllMocks();
  });

  it('renders craving edit fields (intensity)', async () => {
    const id = await db.cravings.add({
      intensity: 3,
      timestamp: new Date(2026, 2, 10, 14, 0).toISOString(),
    });
    const craving = (await db.cravings.get(id))!;

    render(<EntryEditForm entry={craving} type="craving" onClose={() => {}} />);

    for (let i = 1; i <= 5; i++) {
      expect(screen.getByLabelText(`intensity-${i}`)).toBeInTheDocument();
    }
  });

  it('updates craving intensity', async () => {
    const id = await db.cravings.add({
      intensity: 2,
      timestamp: new Date(2026, 2, 10, 14, 0).toISOString(),
    });
    const craving = (await db.cravings.get(id))!;

    render(<EntryEditForm entry={craving} type="craving" onClose={() => {}} />);

    fireEvent.click(screen.getByLabelText('intensity-4'));

    await act(async () => {
      fireEvent.click(screen.getByText('Save'));
    });

    await waitFor(async () => {
      const updated = await db.cravings.get(id);
      expect(updated?.intensity).toBe(4);
    });
  });
});
