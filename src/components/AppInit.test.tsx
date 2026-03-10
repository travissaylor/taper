import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { AppInit } from './AppInit';

describe('AppInit', () => {
  beforeEach(() => {
    vi.restoreAllMocks();

    // Set up navigator.storage mock
    Object.defineProperty(navigator, 'storage', {
      configurable: true,
      value: {
        persist: vi.fn().mockResolvedValue(true),
      },
    });

    // Set up navigator.serviceWorker mock
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: {
        register: vi.fn().mockResolvedValue({}),
      },
    });
  });

  it('calls navigator.storage.persist() on mount', async () => {
    render(<AppInit />);

    await waitFor(() => {
      expect(navigator.storage.persist).toHaveBeenCalledTimes(1);
    });
  });

  it('registers service worker with /sw.js on mount', async () => {
    render(<AppInit />);

    await waitFor(() => {
      expect(navigator.serviceWorker.register).toHaveBeenCalledWith('/sw.js', {
        scope: '/',
        updateViaCache: 'none',
      });
    });
  });

  it('renders null (no DOM output)', () => {
    const { container } = render(<AppInit />);
    expect(container.firstChild).toBeNull();
  });

  it('warns when persist() returns false', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    Object.defineProperty(navigator, 'storage', {
      configurable: true,
      value: {
        persist: vi.fn().mockResolvedValue(false),
      },
    });

    render(<AppInit />);

    await waitFor(() => {
      expect(warnSpy).toHaveBeenCalledWith(
        expect.stringContaining('Persistent storage not granted')
      );
    });
  });

  it('does not warn when persist() returns true', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    render(<AppInit />);

    // Wait for effect to settle
    await waitFor(() => {
      expect(navigator.storage.persist).toHaveBeenCalled();
    });

    expect(warnSpy).not.toHaveBeenCalledWith(
      expect.stringContaining('Persistent storage not granted')
    );
  });
});
