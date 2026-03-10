import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { OnboardingGate } from './OnboardingGate';

// Mock usePreferences
vi.mock('@/lib/store', () => ({
  usePreferences: vi.fn(),
}));

// Mock useHasMounted — return true by default so overlay logic runs
vi.mock('@/hooks/useHasMounted', () => ({
  useHasMounted: vi.fn(() => true),
}));

// Mock OnboardingFlow so we don't need to render the whole flow
vi.mock('./OnboardingFlow', () => ({
  OnboardingFlow: ({ currentPhase }: { currentPhase: string }) => (
    <div data-testid="onboarding-flow" data-phase={currentPhase}>Onboarding Flow</div>
  ),
}));

import { usePreferences } from '@/lib/store';
import { useHasMounted } from '@/hooks/useHasMounted';

const mockUsePreferences = usePreferences as unknown as ReturnType<typeof vi.fn>;
const mockUseHasMounted = useHasMounted as unknown as ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.clearAllMocks();
  mockUseHasMounted.mockReturnValue(true);
});

describe('OnboardingGate', () => {
  it('renders children when onboardingPhase is complete', () => {
    mockUsePreferences.mockImplementation((selector: (s: { onboardingPhase: string }) => unknown) =>
      selector({ onboardingPhase: 'complete' })
    );

    render(
      <OnboardingGate>
        <div data-testid="main-app">Main App Content</div>
      </OnboardingGate>
    );

    expect(screen.getByTestId('main-app')).toBeDefined();
    expect(screen.queryByTestId('onboarding-flow')).toBeNull();
  });

  it('renders overlay with OnboardingFlow when phase is unit_setup', () => {
    mockUsePreferences.mockImplementation((selector: (s: { onboardingPhase: string }) => unknown) =>
      selector({ onboardingPhase: 'unit_setup' })
    );

    render(
      <OnboardingGate>
        <div data-testid="main-app">Main App Content</div>
      </OnboardingGate>
    );

    expect(screen.getByTestId('onboarding-flow')).toBeDefined();
    expect(screen.getByTestId('onboarding-flow').getAttribute('data-phase')).toBe('unit_setup');
  });

  it('renders children (no overlay) when phase is baseline so user can log doses', () => {
    mockUsePreferences.mockImplementation((selector: (s: { onboardingPhase: string }) => unknown) =>
      selector({ onboardingPhase: 'baseline' })
    );

    render(
      <OnboardingGate>
        <div data-testid="main-app">Main App Content</div>
      </OnboardingGate>
    );

    expect(screen.getByTestId('main-app')).toBeDefined();
    expect(screen.queryByTestId('onboarding-flow')).toBeNull();
  });

  it('renders children during SSR (before mount) regardless of phase', () => {
    mockUsePreferences.mockImplementation((selector: (s: { onboardingPhase: string }) => unknown) =>
      selector({ onboardingPhase: 'unit_setup' })
    );
    // Simulate SSR — not mounted yet
    mockUseHasMounted.mockReturnValue(false);

    render(
      <OnboardingGate>
        <div data-testid="main-app">Main App Content</div>
      </OnboardingGate>
    );

    // Should render children for SSR safety
    expect(screen.getByTestId('main-app')).toBeDefined();
    expect(screen.queryByTestId('onboarding-flow')).toBeNull();
  });
});
