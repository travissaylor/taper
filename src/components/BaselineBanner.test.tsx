import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BaselineBanner } from './BaselineBanner';

describe('BaselineBanner', () => {
  it('renders "Learning your pattern" heading', () => {
    render(
      <BaselineBanner dayCount={3} totalAmount={4.5} unit="grams" />
    );
    expect(screen.getByText('Learning your pattern')).toBeDefined();
  });

  it('displays the day count progress', () => {
    render(
      <BaselineBanner dayCount={3} totalAmount={4.5} unit="grams" />
    );
    expect(screen.getByText(/3.*5/)).toBeDefined();
  });

  it('shows today\'s total amount', () => {
    render(
      <BaselineBanner dayCount={2} totalAmount={7.5} unit="grams" />
    );
    // Should show the amount somewhere
    expect(screen.getByText(/7\.5/)).toBeDefined();
  });

  it('does not show target or goal language', () => {
    const { container } = render(
      <BaselineBanner dayCount={3} totalAmount={4.5} unit="grams" />
    );
    const text = container.textContent ?? '';
    expect(text.toLowerCase()).not.toContain('target');
    expect(text.toLowerCase()).not.toContain('goal');
    expect(text.toLowerCase()).not.toContain('limit');
  });

  it('shows calm, non-judgmental subtext', () => {
    render(
      <BaselineBanner dayCount={1} totalAmount={2.0} unit="grams" />
    );
    // Should have some supportive/calm text
    expect(screen.getByText(/keep logging/i)).toBeDefined();
  });

  it('renders with capsules unit label', () => {
    render(
      <BaselineBanner dayCount={2} totalAmount={6} unit="capsules" />
    );
    expect(screen.getByText(/cap/i)).toBeDefined();
  });
});
