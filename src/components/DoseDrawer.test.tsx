import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { DoseDrawer } from './DoseDrawer';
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

describe('DoseDrawer', () => {
  describe('rendering', () => {
    it('renders drawer content when open=true', () => {
      render(<DoseDrawer open={true} onOpenChange={noop} onLogCraving={noop} />);
      expect(screen.getByRole('textbox', { name: 'Amount' })).toBeDefined();
    });

    it('does not render drawer content when open=false', () => {
      render(<DoseDrawer open={false} onOpenChange={noop} onLogCraving={noop} />);
      expect(screen.queryByRole('textbox', { name: 'Amount' })).toBeNull();
    });

    it('renders Log dose confirm button', () => {
      render(<DoseDrawer open={true} onOpenChange={noop} onLogCraving={noop} />);
      expect(screen.getByRole('button', { name: 'Log dose' })).toBeDefined();
    });

    it('renders unit label button showing "g" for grams', () => {
      usePreferences.setState({ unit: 'grams' });
      render(<DoseDrawer open={true} onOpenChange={noop} onLogCraving={noop} />);
      expect(screen.getByRole('button', { name: /toggle unit/i })).toBeDefined();
      expect(screen.getByText('g')).toBeDefined();
    });

    it('renders unit label button showing "caps" for capsules', () => {
      usePreferences.setState({ unit: 'capsules' });
      render(<DoseDrawer open={true} onOpenChange={noop} onLogCraving={noop} />);
      expect(screen.getByText('caps')).toBeDefined();
    });

    it('renders mood slider', () => {
      render(<DoseDrawer open={true} onOpenChange={noop} onLogCraving={noop} />);
      expect(screen.getByRole('slider', { name: /mood/i })).toBeDefined();
    });

    it('renders "Resisting? Log as craving instead" link', () => {
      render(<DoseDrawer open={true} onOpenChange={noop} onLogCraving={noop} />);
      expect(screen.getByText(/Resisting\? Log as craving instead/i)).toBeDefined();
    });
  });

  describe('input validation', () => {
    it('confirm button is disabled when input is empty', () => {
      render(<DoseDrawer open={true} onOpenChange={noop} onLogCraving={noop} />);
      const confirmButton = screen.getByRole('button', { name: 'Log dose' }) as HTMLButtonElement;
      expect(confirmButton.disabled).toBe(true);
    });

    it('confirm button is disabled when input is just "."', () => {
      render(<DoseDrawer open={true} onOpenChange={noop} onLogCraving={noop} />);
      const input = screen.getByRole('textbox', { name: 'Amount' });
      fireEvent.change(input, { target: { value: '.' } });
      const confirmButton = screen.getByRole('button', { name: 'Log dose' }) as HTMLButtonElement;
      expect(confirmButton.disabled).toBe(true);
    });

    it('confirm button is enabled when input has a valid number', () => {
      render(<DoseDrawer open={true} onOpenChange={noop} onLogCraving={noop} />);
      const input = screen.getByRole('textbox', { name: 'Amount' });
      fireEvent.change(input, { target: { value: '4.5' } });
      const confirmButton = screen.getByRole('button', { name: 'Log dose' }) as HTMLButtonElement;
      expect(confirmButton.disabled).toBe(false);
    });

    it('input uses type="text" inputMode="decimal"', () => {
      render(<DoseDrawer open={true} onOpenChange={noop} onLogCraving={noop} />);
      const input = screen.getByRole('textbox', { name: 'Amount' }) as HTMLInputElement;
      expect(input.type).toBe('text');
      expect(input.getAttribute('inputmode')).toBe('decimal');
    });

    it('sanitizes non-numeric characters from input', () => {
      render(<DoseDrawer open={true} onOpenChange={noop} onLogCraving={noop} />);
      const input = screen.getByRole('textbox', { name: 'Amount' }) as HTMLInputElement;
      fireEvent.change(input, { target: { value: '3.5abc' } });
      expect(input.value).toBe('3.5');
    });
  });

  describe('dose saving', () => {
    it('saves dose with correct fields when confirm is clicked', async () => {
      render(<DoseDrawer open={true} onOpenChange={noop} onLogCraving={noop} />);
      const input = screen.getByRole('textbox', { name: 'Amount' });
      fireEvent.change(input, { target: { value: '4.5' } });
      fireEvent.click(screen.getByRole('button', { name: 'Log dose' }));

      await waitFor(async () => {
        const doses = await db.doses.toArray();
        expect(doses).toHaveLength(1);
        expect(doses[0].amount).toBe(4.5);
        expect(doses[0].unit).toBe('grams');
        expect(doses[0].gramsEquivalent).toBe(4.5);
      });
    });

    it('calculates gramsEquivalent correctly for capsules (amount * capsuleWeight)', async () => {
      usePreferences.setState({ unit: 'capsules', capsuleWeight: 0.5 });
      render(<DoseDrawer open={true} onOpenChange={noop} onLogCraving={noop} />);
      const input = screen.getByRole('textbox', { name: 'Amount' });
      fireEvent.change(input, { target: { value: '9' } });
      fireEvent.click(screen.getByRole('button', { name: 'Log dose' }));

      await waitFor(async () => {
        const doses = await db.doses.toArray();
        expect(doses).toHaveLength(1);
        expect(doses[0].amount).toBe(9);
        expect(doses[0].unit).toBe('capsules');
        expect(doses[0].gramsEquivalent).toBeCloseTo(4.5);
      });
    });

    it('saves dose without mood when slider is not interacted with', async () => {
      render(<DoseDrawer open={true} onOpenChange={noop} onLogCraving={noop} />);
      const input = screen.getByRole('textbox', { name: 'Amount' });
      fireEvent.change(input, { target: { value: '2' } });
      fireEvent.click(screen.getByRole('button', { name: 'Log dose' }));

      await waitFor(async () => {
        const doses = await db.doses.toArray();
        expect(doses).toHaveLength(1);
        expect(doses[0].mood).toBeUndefined();
      });
    });

    it('saves dose with mood as float when slider is changed', async () => {
      render(<DoseDrawer open={true} onOpenChange={noop} onLogCraving={noop} />);
      const slider = screen.getByRole('slider', { name: /mood/i });
      fireEvent.change(slider, { target: { value: '0.75' } });

      const input = screen.getByRole('textbox', { name: 'Amount' });
      fireEvent.change(input, { target: { value: '2' } });
      fireEvent.click(screen.getByRole('button', { name: 'Log dose' }));

      await waitFor(async () => {
        const doses = await db.doses.toArray();
        expect(doses).toHaveLength(1);
        expect(doses[0].mood).toBe(0.75);
      });
    });

    it('dose timestamp is approximately now when advanced section not used', async () => {
      const before = Date.now();
      render(<DoseDrawer open={true} onOpenChange={noop} onLogCraving={noop} />);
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

    it('calls onOpenChange(false) after successful save', async () => {
      const onOpenChange = vi.fn();
      render(<DoseDrawer open={true} onOpenChange={onOpenChange} onLogCraving={noop} />);
      const input = screen.getByRole('textbox', { name: 'Amount' });
      fireEvent.change(input, { target: { value: '4.5' } });
      fireEvent.click(screen.getByRole('button', { name: 'Log dose' }));

      await waitFor(() => {
        expect(onOpenChange).toHaveBeenCalledWith(false);
      });
    });
  });

  describe('unit toggle', () => {
    it('toggles unit from grams to capsules when unit label is tapped', () => {
      usePreferences.setState({ unit: 'grams' });
      render(<DoseDrawer open={true} onOpenChange={noop} onLogCraving={noop} />);
      fireEvent.click(screen.getByRole('button', { name: /toggle unit/i }));
      expect(screen.getByText('caps')).toBeDefined();
    });

    it('toggles unit from capsules to grams when unit label is tapped', () => {
      usePreferences.setState({ unit: 'capsules' });
      render(<DoseDrawer open={true} onOpenChange={noop} onLogCraving={noop} />);
      fireEvent.click(screen.getByRole('button', { name: /toggle unit/i }));
      expect(screen.getByText('g')).toBeDefined();
    });

    it('converts amount correctly on unit toggle (4.5g at 0.5g/cap = 9 caps)', () => {
      usePreferences.setState({ unit: 'grams', capsuleWeight: 0.5 });
      render(<DoseDrawer open={true} onOpenChange={noop} onLogCraving={noop} />);
      const input = screen.getByRole('textbox', { name: 'Amount' }) as HTMLInputElement;
      fireEvent.change(input, { target: { value: '4.5' } });
      fireEvent.click(screen.getByRole('button', { name: /toggle unit/i }));
      expect(input.value).toBe('9');
    });

    it('drops trailing .0 after conversion (9.0 becomes "9")', () => {
      usePreferences.setState({ unit: 'grams', capsuleWeight: 0.5 });
      render(<DoseDrawer open={true} onOpenChange={noop} onLogCraving={noop} />);
      const input = screen.getByRole('textbox', { name: 'Amount' }) as HTMLInputElement;
      fireEvent.change(input, { target: { value: '4.5' } });
      fireEvent.click(screen.getByRole('button', { name: /toggle unit/i }));
      // 4.5 / 0.5 = 9.0 -> "9"
      expect(input.value).toBe('9');
    });

    it('persists unit preference to Zustand on toggle', () => {
      usePreferences.setState({ unit: 'grams' });
      render(<DoseDrawer open={true} onOpenChange={noop} onLogCraving={noop} />);
      fireEvent.click(screen.getByRole('button', { name: /toggle unit/i }));
      expect(usePreferences.getState().unit).toBe('capsules');
    });
  });

  describe('advanced section', () => {
    it('advanced section is hidden by default', () => {
      render(<DoseDrawer open={true} onOpenChange={noop} onLogCraving={noop} />);
      expect(screen.queryByLabelText(/date/i)).toBeNull();
    });

    it('clicking Advanced toggle shows date and time inputs', () => {
      render(<DoseDrawer open={true} onOpenChange={noop} onLogCraving={noop} />);
      fireEvent.click(screen.getByRole('button', { name: /advanced/i }));
      expect(screen.getByLabelText(/date/i)).toBeDefined();
      expect(screen.getByLabelText(/time/i)).toBeDefined();
    });

    it('uses custom date/time for timestamp when advanced fields are filled', async () => {
      render(<DoseDrawer open={true} onOpenChange={noop} onLogCraving={noop} />);
      fireEvent.click(screen.getByRole('button', { name: /advanced/i }));

      fireEvent.change(screen.getByLabelText(/date/i), { target: { value: '2024-01-15' } });
      fireEvent.change(screen.getByLabelText(/time/i), { target: { value: '10:30' } });

      const input = screen.getByRole('textbox', { name: 'Amount' });
      fireEvent.change(input, { target: { value: '2' } });
      fireEvent.click(screen.getByRole('button', { name: 'Log dose' }));

      await waitFor(async () => {
        const doses = await db.doses.toArray();
        expect(doses).toHaveLength(1);
        const ts = new Date(doses[0].timestamp);
        expect(ts.getFullYear()).toBe(2024);
        expect(ts.getMonth()).toBe(0); // January
        expect(ts.getDate()).toBe(15);
      });
    });
  });

  describe('state reset', () => {
    it('resets input when drawer re-opens', async () => {
      const { rerender } = render(<DoseDrawer open={true} onOpenChange={noop} onLogCraving={noop} />);
      const input = screen.getByRole('textbox', { name: 'Amount' }) as HTMLInputElement;
      fireEvent.change(input, { target: { value: '4.5' } });
      expect(input.value).toBe('4.5');

      // Close and reopen
      rerender(<DoseDrawer open={false} onOpenChange={noop} onLogCraving={noop} />);
      rerender(<DoseDrawer open={true} onOpenChange={noop} onLogCraving={noop} />);

      const newInput = screen.getByRole('textbox', { name: 'Amount' }) as HTMLInputElement;
      expect(newInput.value).toBe('');
    });
  });
});
