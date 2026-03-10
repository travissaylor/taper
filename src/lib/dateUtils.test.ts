import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { formatRelativeTime, startOfDay, formatDateSegment } from './dateUtils';

describe('formatRelativeTime', () => {
  beforeEach(() => {
    // Fix current time to 2026-03-10T12:00:00Z
    vi.setSystemTime(new Date('2026-03-10T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns "0m ago" for 30 seconds ago', () => {
    const ts = new Date('2026-03-10T11:59:30Z').toISOString();
    expect(formatRelativeTime(ts)).toBe('0m ago');
  });

  it('returns "5m ago" for 5 minutes ago', () => {
    const ts = new Date('2026-03-10T11:55:00Z').toISOString();
    expect(formatRelativeTime(ts)).toBe('5m ago');
  });

  it('returns "1h ago" for 90 minutes ago', () => {
    const ts = new Date('2026-03-10T10:30:00Z').toISOString();
    expect(formatRelativeTime(ts)).toBe('1h ago');
  });

  it('returns "3h ago" for 3 hours ago', () => {
    const ts = new Date('2026-03-10T09:00:00Z').toISOString();
    expect(formatRelativeTime(ts)).toBe('3h ago');
  });

  it('returns "1d ago" for 25 hours ago', () => {
    const ts = new Date('2026-03-09T11:00:00Z').toISOString();
    expect(formatRelativeTime(ts)).toBe('1d ago');
  });
});

describe('startOfDay', () => {
  it('returns ISO string for midnight of today when no arg given', () => {
    // Use a fixed date with a known local time
    vi.setSystemTime(new Date('2026-03-10T15:30:00'));
    const result = startOfDay();
    // Should be midnight of 2026-03-10 local time
    const parsed = new Date(result);
    expect(parsed.getHours()).toBe(0);
    expect(parsed.getMinutes()).toBe(0);
    expect(parsed.getSeconds()).toBe(0);
    expect(parsed.getMilliseconds()).toBe(0);
    vi.useRealTimers();
  });

  it('returns ISO string for midnight of given date', () => {
    const date = new Date('2026-03-05T10:00:00');
    const result = startOfDay(date);
    const parsed = new Date(result);
    expect(parsed.getFullYear()).toBe(2026);
    expect(parsed.getMonth()).toBe(2); // March = index 2
    expect(parsed.getDate()).toBe(5);
    expect(parsed.getHours()).toBe(0);
    expect(parsed.getMinutes()).toBe(0);
  });
});

describe('formatDateSegment', () => {
  it('returns YYYY-MM-DD format', () => {
    const date = new Date(2026, 2, 10); // March 10, 2026
    expect(formatDateSegment(date)).toBe('2026-03-10');
  });

  it('pads month and day with zeros', () => {
    const date = new Date(2026, 0, 5); // January 5, 2026
    expect(formatDateSegment(date)).toBe('2026-01-05');
  });
});
