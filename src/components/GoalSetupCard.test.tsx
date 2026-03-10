import 'fake-indexeddb/auto';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { GoalSetupCard } from './GoalSetupCard';
import { usePreferences } from '@/lib/store';

// Reset Zustand state between tests
beforeEach(() => {
  usePreferences.setState({
    unit: 'grams',
    capsuleWeight: 0.5,
    onboardingPhase: 'goal_setup',
    dailyAmountGoalGrams: null,
    dailyDoseCountGoal: null,
    firstDoseHourGoal: null,
    weeklyReductionTargetGrams: null,
  });
});

describe('GoalSetupCard', () => {
  it('renders directional framing text — guidelines, not rules', () => {
    render(<GoalSetupCard />);
    expect(screen.getByText(/guidelines, not rules/i)).toBeDefined();
  });

  it('renders "Any progress counts" framing text', () => {
    render(<GoalSetupCard />);
    expect(screen.getByText(/any progress counts/i)).toBeDefined();
  });

  it('renders daily amount goal input with directional label', () => {
    render(<GoalSetupCard />);
    expect(screen.getByText(/aim for less/i)).toBeDefined();
  });

  it('renders dose frequency goal input with directional label', () => {
    render(<GoalSetupCard />);
    expect(screen.getByText(/aim for fewer/i)).toBeDefined();
  });

  it('renders first dose time goal picker with directional label', () => {
    render(<GoalSetupCard />);
    expect(screen.getByText(/try to wait/i)).toBeDefined();
  });

  it('renders a Done button', () => {
    render(<GoalSetupCard />);
    expect(screen.getByRole('button', { name: /done/i })).toBeDefined();
  });

  it('has no fail/failed language', () => {
    const { container } = render(<GoalSetupCard />);
    const text = container.textContent ?? '';
    expect(text.toLowerCase()).not.toContain('fail');
    expect(text.toLowerCase()).not.toContain('failed');
  });

  it('has no pass/target met language', () => {
    const { container } = render(<GoalSetupCard />);
    const text = container.textContent ?? '';
    expect(text.toLowerCase()).not.toContain('target met');
    expect(text.toLowerCase()).not.toContain('pass');
  });

  it('has no miss language', () => {
    const { container } = render(<GoalSetupCard />);
    const text = container.textContent ?? '';
    expect(text.toLowerCase()).not.toContain('miss');
  });

  it('clicking Done with empty inputs stores nulls and advances to complete', () => {
    const setOnboardingPhase = vi.fn();
    const setDailyAmountGoal = vi.fn();
    const setDailyDoseCountGoal = vi.fn();
    const setFirstDoseHourGoal = vi.fn();

    usePreferences.setState({
      setOnboardingPhase,
      setDailyAmountGoal,
      setDailyDoseCountGoal,
      setFirstDoseHourGoal,
    });

    render(<GoalSetupCard />);
    fireEvent.click(screen.getByRole('button', { name: /done/i }));

    expect(setDailyAmountGoal).toHaveBeenCalledWith(null);
    expect(setDailyDoseCountGoal).toHaveBeenCalledWith(null);
    expect(setFirstDoseHourGoal).toHaveBeenCalledWith(null);
    expect(setOnboardingPhase).toHaveBeenCalledWith('complete');
  });

  it('stores daily amount goal value when filled in', () => {
    const setDailyAmountGoal = vi.fn();
    usePreferences.setState({ setDailyAmountGoal });

    render(<GoalSetupCard />);
    const amountInput = screen.getByLabelText(/aim for less/i);
    fireEvent.change(amountInput, { target: { value: '5' } });
    fireEvent.click(screen.getByRole('button', { name: /done/i }));

    expect(setDailyAmountGoal).toHaveBeenCalledWith(5);
  });

  it('stores dose count goal value when filled in', () => {
    const setDailyDoseCountGoal = vi.fn();
    usePreferences.setState({ setDailyDoseCountGoal });

    render(<GoalSetupCard />);
    const countInput = screen.getByLabelText(/aim for fewer/i);
    fireEvent.change(countInput, { target: { value: '3' } });
    fireEvent.click(screen.getByRole('button', { name: /done/i }));

    expect(setDailyDoseCountGoal).toHaveBeenCalledWith(3);
  });

  it('stores first dose hour goal when filled in', () => {
    const setFirstDoseHourGoal = vi.fn();
    usePreferences.setState({ setFirstDoseHourGoal });

    render(<GoalSetupCard />);
    const hourSelect = screen.getByLabelText(/try to wait/i);
    fireEvent.change(hourSelect, { target: { value: '10' } });
    fireEvent.click(screen.getByRole('button', { name: /done/i }));

    expect(setFirstDoseHourGoal).toHaveBeenCalledWith(10);
  });
});
