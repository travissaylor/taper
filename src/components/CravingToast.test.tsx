import 'fake-indexeddb/auto';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { CravingToast } from './CravingToast';
import { db } from '@/lib/db';

beforeEach(async () => {
  await db.cravings.clear();
  vi.useRealTimers();
});

describe('CravingToast', () => {
  it('renders intensity buttons 1-5', async () => {
    const id = await db.cravings.add({ timestamp: new Date().toISOString() });
    render(<CravingToast cravingId={id as number} onDismiss={() => {}} />);

    for (const n of [1, 2, 3, 4, 5]) {
      expect(screen.getByRole('button', { name: `Intensity ${n}` })).toBeDefined();
    }
  });

  it('updates craving intensity on tap', async () => {
    const id = await db.cravings.add({ timestamp: new Date().toISOString() });
    render(<CravingToast cravingId={id as number} onDismiss={() => {}} />);

    fireEvent.click(screen.getByRole('button', { name: 'Intensity 3' }));

    await waitFor(async () => {
      const craving = await db.cravings.get(id as number);
      expect(craving?.intensity).toBe(3);
    });
  });

  it('calls onDismiss after intensity selection', async () => {
    const id = await db.cravings.add({ timestamp: new Date().toISOString() });
    const onDismiss = vi.fn();
    render(<CravingToast cravingId={id as number} onDismiss={onDismiss} />);

    fireEvent.click(screen.getByRole('button', { name: 'Intensity 4' }));

    await waitFor(() => {
      expect(onDismiss).toHaveBeenCalledOnce();
    });
  });

  it('auto-dismisses after 3 seconds timeout', async () => {
    // Add craving BEFORE fake timers to avoid hanging fake-indexeddb promises
    const id = await db.cravings.add({ timestamp: new Date().toISOString() });
    const onDismiss = vi.fn();

    vi.useFakeTimers();
    render(<CravingToast cravingId={id as number} onDismiss={onDismiss} />);

    expect(onDismiss).not.toHaveBeenCalled();

    vi.advanceTimersByTime(3000);

    expect(onDismiss).toHaveBeenCalledOnce();

    vi.useRealTimers();
  });
});
