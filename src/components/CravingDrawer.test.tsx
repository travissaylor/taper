import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { CravingDrawer } from './CravingDrawer';
import { db } from '@/lib/db';

// Clean up Dexie between tests
beforeEach(async () => {
  await db.cravings.clear();
});

const noop = () => {};

describe('CravingDrawer', () => {
  describe('rendering', () => {
    it('renders drawer content when open=true', () => {
      render(<CravingDrawer open={true} onOpenChange={noop} />);
      expect(screen.getByRole('heading', { name: /log craving/i })).toBeDefined();
    });

    it('does not render drawer content when open=false', () => {
      render(<CravingDrawer open={false} onOpenChange={noop} />);
      expect(screen.queryByText(/how strong/i)).toBeNull();
    });

    it('renders "Log craving" confirm button', () => {
      render(<CravingDrawer open={true} onOpenChange={noop} />);
      expect(screen.getByRole('button', { name: /log craving/i })).toBeDefined();
    });

    it('renders intensity slider', () => {
      render(<CravingDrawer open={true} onOpenChange={noop} />);
      expect(screen.getByRole('slider', { name: /intensity/i })).toBeDefined();
    });

    it('renders "How strong is it?" label', () => {
      render(<CravingDrawer open={true} onOpenChange={noop} />);
      expect(screen.getByText(/how strong is it/i)).toBeDefined();
    });
  });

  describe('craving saving', () => {
    it('saves craving without intensity when slider not interacted with', async () => {
      render(<CravingDrawer open={true} onOpenChange={noop} />);
      fireEvent.click(screen.getByRole('button', { name: /log craving/i }));

      await waitFor(async () => {
        const cravings = await db.cravings.toArray();
        expect(cravings).toHaveLength(1);
        expect(cravings[0].intensity).toBeUndefined();
      });
    });

    it('saves craving with intensity as float when slider is changed', async () => {
      render(<CravingDrawer open={true} onOpenChange={noop} />);
      const slider = screen.getByRole('slider', { name: /intensity/i });
      fireEvent.change(slider, { target: { value: '0.8' } });
      fireEvent.click(screen.getByRole('button', { name: /log craving/i }));

      await waitFor(async () => {
        const cravings = await db.cravings.toArray();
        expect(cravings).toHaveLength(1);
        expect(cravings[0].intensity).toBe(0.8);
      });
    });

    it('saves craving with a timestamp approximately now', async () => {
      const before = Date.now();
      render(<CravingDrawer open={true} onOpenChange={noop} />);
      fireEvent.click(screen.getByRole('button', { name: /log craving/i }));

      await waitFor(async () => {
        const cravings = await db.cravings.toArray();
        expect(cravings).toHaveLength(1);
        const saved = new Date(cravings[0].timestamp).getTime();
        const after = Date.now();
        expect(saved).toBeGreaterThanOrEqual(before - 2000);
        expect(saved).toBeLessThanOrEqual(after + 2000);
      });
    });

    it('calls onOpenChange(false) after successful save', async () => {
      const onOpenChange = vi.fn();
      render(<CravingDrawer open={true} onOpenChange={onOpenChange} />);
      fireEvent.click(screen.getByRole('button', { name: /log craving/i }));

      await waitFor(() => {
        expect(onOpenChange).toHaveBeenCalledWith(false);
      });
    });
  });

  describe('state reset', () => {
    it('resets intensity when drawer re-opens', async () => {
      const { rerender } = render(<CravingDrawer open={true} onOpenChange={noop} />);
      const slider = screen.getByRole('slider', { name: /intensity/i }) as HTMLInputElement;
      fireEvent.change(slider, { target: { value: '0.9' } });
      expect(slider.value).toBe('0.9');

      // Close and reopen
      rerender(<CravingDrawer open={false} onOpenChange={noop} />);
      rerender(<CravingDrawer open={true} onOpenChange={noop} />);

      // After reopen, the slider should have default value (0.5)
      const newSlider = screen.getByRole('slider', { name: /intensity/i }) as HTMLInputElement;
      expect(newSlider.value).toBe('0.5');
    });
  });
});
