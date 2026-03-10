import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TaperPlanCard } from './TaperPlanCard';

// Mock usePreferences
vi.mock('@/lib/store', () => ({
  usePreferences: vi.fn(),
}));

// Mock useBaselineStats
vi.mock('@/hooks/useBaselineStats', () => ({
  useBaselineStats: vi.fn(),
}));

import { usePreferences } from '@/lib/store';
import { useBaselineStats } from '@/hooks/useBaselineStats';

const mockUsePreferences = usePreferences as unknown as ReturnType<typeof vi.fn>;
const mockUseBaselineStats = useBaselineStats as unknown as ReturnType<typeof vi.fn>;

const mockSetWeeklyReductionTarget = vi.fn();
const mockSetDailyAmountGoal = vi.fn();
const mockSetOnboardingPhase = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  mockUsePreferences.mockImplementation((selector: (s: {
    setWeeklyReductionTarget: typeof mockSetWeeklyReductionTarget;
    setDailyAmountGoal: typeof mockSetDailyAmountGoal;
    setOnboardingPhase: typeof mockSetOnboardingPhase;
  }) => unknown) =>
    selector({
      setWeeklyReductionTarget: mockSetWeeklyReductionTarget,
      setDailyAmountGoal: mockSetDailyAmountGoal,
      setOnboardingPhase: mockSetOnboardingPhase,
    })
  );
  mockUseBaselineStats.mockReturnValue({
    dayCount: 5,
    avgDailyGrams: 10.0,
    isReady: true,
    doses: [],
  });
});

describe('TaperPlanCard', () => {
  it('renders "Sounds good" and "Skip for now" buttons', () => {
    render(<TaperPlanCard />);
    expect(screen.getByText('Sounds good')).toBeDefined();
    expect(screen.getByText('Skip for now')).toBeDefined();
  });

  it('shows baseline average and suggested weekly target', () => {
    render(<TaperPlanCard />);
    // 10g baseline, 9g target (10% reduction)
    expect(screen.getAllByText(/10/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/9/).length).toBeGreaterThan(0);
  });

  it('accepting stores weeklyReductionTargetGrams and dailyAmountGoalGrams and advances to goal_setup', () => {
    render(<TaperPlanCard />);
    fireEvent.click(screen.getByText('Sounds good'));

    // 10g * 0.9 = 9g
    expect(mockSetWeeklyReductionTarget).toHaveBeenCalledWith(9);
    expect(mockSetDailyAmountGoal).toHaveBeenCalledWith(9);
    expect(mockSetOnboardingPhase).toHaveBeenCalledWith('goal_setup');
  });

  it('skipping stores null weeklyReductionTargetGrams and advances to goal_setup', () => {
    render(<TaperPlanCard />);
    fireEvent.click(screen.getByText('Skip for now'));

    expect(mockSetWeeklyReductionTarget).toHaveBeenCalledWith(null);
    expect(mockSetOnboardingPhase).toHaveBeenCalledWith('goal_setup');
  });

  it('shows "Adjust" button that reveals input', () => {
    render(<TaperPlanCard />);
    fireEvent.click(screen.getByText('Adjust'));
    // After clicking adjust, should see an input
    const input = screen.getByDisplayValue('9');
    expect(input).toBeDefined();
  });

  it('shows loading skeleton when useBaselineStats returns undefined', () => {
    mockUseBaselineStats.mockReturnValue(undefined);
    const { container } = render(<TaperPlanCard />);
    // Should show some loading indicator, not crash
    expect(container.firstChild).toBeDefined();
  });

  it('shows fallback when avgDailyGrams is 0', () => {
    mockUseBaselineStats.mockReturnValue({
      dayCount: 0,
      avgDailyGrams: 0,
      isReady: false,
      doses: [],
    });
    render(<TaperPlanCard />);
    expect(screen.getByText(/not enough data/i)).toBeDefined();
  });
});
