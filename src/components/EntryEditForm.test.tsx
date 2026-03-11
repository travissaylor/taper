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
  it('renders dose edit fields (amount, time, mood slider)', async () => {
    const id = await db.doses.add({
      amount: 2.5,
      unit: 'grams',
      gramsEquivalent: 2.5,
      timestamp: new Date(2026, 2, 10, 9, 30).toISOString(),
      mood: 0.5,
    });
    const dose = (await db.doses.get(id))!;

    render(<EntryEditForm entry={dose} type="dose" onClose={() => {}} />);

    expect(screen.getByLabelText('amount')).toBeInTheDocument();
    expect(screen.getByLabelText('time')).toBeInTheDocument();
    expect(screen.getByRole('slider', { name: /mood/i })).toBeInTheDocument();
  });

  it('converts legacy string mood to float on load (okay → 0.5)', async () => {
    const id = await db.doses.add({
      amount: 2.5,
      unit: 'grams',
      gramsEquivalent: 2.5,
      timestamp: new Date(2026, 2, 10, 9, 30).toISOString(),
      mood: 'okay' as unknown as number,
    });
    const dose = (await db.doses.get(id))!;

    render(<EntryEditForm entry={dose} type="dose" onClose={() => {}} />);

    const slider = screen.getByRole('slider', { name: /mood/i }) as HTMLInputElement;
    expect(parseFloat(slider.value)).toBeCloseTo(0.5);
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

  it('saves dose with float mood value when slider is changed', async () => {
    const id = await db.doses.add({
      amount: 2.5,
      unit: 'grams',
      gramsEquivalent: 2.5,
      timestamp: new Date(2026, 2, 10, 9, 30).toISOString(),
    });
    const dose = (await db.doses.get(id))!;

    render(<EntryEditForm entry={dose} type="dose" onClose={() => {}} />);

    const slider = screen.getByRole('slider', { name: /mood/i });
    fireEvent.change(slider, { target: { value: '0.75' } });

    await act(async () => {
      fireEvent.click(screen.getByText('Save'));
    });

    await waitFor(async () => {
      const updated = await db.doses.get(id);
      expect(updated?.mood).toBe(0.75);
    });
  });

  it('deletes dose from Dexie after inline confirmation', async () => {
    const id = await db.doses.add({
      amount: 2.5,
      unit: 'grams',
      gramsEquivalent: 2.5,
      timestamp: new Date(2026, 2, 10, 9, 30).toISOString(),
    });
    const dose = (await db.doses.get(id))!;

    render(<EntryEditForm entry={dose} type="dose" onClose={() => {}} />);

    // First click shows inline confirmation
    await act(async () => {
      fireEvent.click(screen.getByLabelText('delete'));
    });

    expect(screen.getByText('Delete this entry?')).toBeInTheDocument();

    // Second click on "confirm delete" actually deletes
    await act(async () => {
      fireEvent.click(screen.getByLabelText('confirm delete'));
    });

    await waitFor(async () => {
      const result = await db.doses.get(id);
      expect(result).toBeUndefined();
    });
  });

  it('does not delete when inline confirmation cancelled', async () => {
    const id = await db.doses.add({
      amount: 2.5,
      unit: 'grams',
      gramsEquivalent: 2.5,
      timestamp: new Date(2026, 2, 10, 9, 30).toISOString(),
    });
    const dose = (await db.doses.get(id))!;

    render(<EntryEditForm entry={dose} type="dose" onClose={() => {}} />);

    // First click shows inline confirmation
    await act(async () => {
      fireEvent.click(screen.getByLabelText('delete'));
    });

    expect(screen.getByText('Delete this entry?')).toBeInTheDocument();

    // Click Cancel — dose should still exist
    await act(async () => {
      fireEvent.click(screen.getByText('Cancel'));
    });

    const result = await db.doses.get(id);
    expect(result).toBeDefined();
    expect(result?.amount).toBe(2.5);
  });

  it('renders craving edit fields (intensity slider)', async () => {
    const id = await db.cravings.add({
      intensity: 0.6,
      timestamp: new Date(2026, 2, 10, 14, 0).toISOString(),
    });
    const craving = (await db.cravings.get(id))!;

    render(<EntryEditForm entry={craving} type="craving" onClose={() => {}} />);

    expect(screen.getByRole('slider', { name: /intensity/i })).toBeInTheDocument();
  });

  it('converts legacy integer intensity (1-5) to float on load', async () => {
    const id = await db.cravings.add({
      intensity: 3 as unknown as number, // legacy value
      timestamp: new Date(2026, 2, 10, 14, 0).toISOString(),
    });
    const craving = (await db.cravings.get(id))!;

    render(<EntryEditForm entry={craving} type="craving" onClose={() => {}} />);

    const slider = screen.getByRole('slider', { name: /intensity/i }) as HTMLInputElement;
    // 3 / 5 = 0.6
    expect(parseFloat(slider.value)).toBeCloseTo(0.6);
  });

  it('updates craving intensity as float via slider', async () => {
    const id = await db.cravings.add({
      intensity: 0.4,
      timestamp: new Date(2026, 2, 10, 14, 0).toISOString(),
    });
    const craving = (await db.cravings.get(id))!;

    render(<EntryEditForm entry={craving} type="craving" onClose={() => {}} />);

    const slider = screen.getByRole('slider', { name: /intensity/i });
    fireEvent.change(slider, { target: { value: '0.8' } });

    await act(async () => {
      fireEvent.click(screen.getByText('Save'));
    });

    await waitFor(async () => {
      const updated = await db.cravings.get(id);
      expect(updated?.intensity).toBe(0.8);
    });
  });
});
