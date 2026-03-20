import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { TaperSetupScreen } from './TaperSetupScreen';
import { usePreferences } from '@/lib/store';

// Reset Zustand state between tests
beforeEach(() => {
  usePreferences.setState({
    unit: 'grams',
    capsuleWeight: 0.5,
    setTaperPlan: vi.fn(),
    setCapsuleWeight: vi.fn(),
    setTaperSetupDismissed: vi.fn(),
    setUnit: vi.fn(),
  });
});

describe('TaperSetupScreen', () => {
  describe('capsule weight input visibility', () => {
    it('does not render capsule weight input when unit is grams', () => {
      usePreferences.setState({ unit: 'grams' });
      render(<TaperSetupScreen />);
      expect(screen.queryByLabelText(/grams per capsule/i)).toBeNull();
    });

    it('renders capsule weight input when unit is capsules', () => {
      usePreferences.setState({ unit: 'capsules', capsuleWeight: 0.5 });
      render(<TaperSetupScreen />);
      const input = screen.getByLabelText(/grams per capsule/i);
      expect(input).toBeDefined();
    });

    it('shows current store capsuleWeight value in the input when unit is capsules', () => {
      usePreferences.setState({ unit: 'capsules', capsuleWeight: 0.75 });
      render(<TaperSetupScreen />);
      const input = screen.getByLabelText(/grams per capsule/i) as HTMLInputElement;
      expect(input.value).toBe('0.75');
    });
  });

  describe('capsule weight input interaction', () => {
    it('calls setCapsuleWeight on the store when a valid decimal is typed', () => {
      const setCapsuleWeight = vi.fn();
      usePreferences.setState({ unit: 'capsules', capsuleWeight: 0.5, setCapsuleWeight });
      render(<TaperSetupScreen />);
      const input = screen.getByLabelText(/grams per capsule/i);
      fireEvent.change(input, { target: { value: '0.6' } });
      expect(setCapsuleWeight).toHaveBeenCalledWith(0.6);
    });

    it('does not call setCapsuleWeight when input is invalid (e.g. ".")', () => {
      const setCapsuleWeight = vi.fn();
      usePreferences.setState({ unit: 'capsules', capsuleWeight: 0.5, setCapsuleWeight });
      render(<TaperSetupScreen />);
      const input = screen.getByLabelText(/grams per capsule/i);
      fireEvent.change(input, { target: { value: '.' } });
      expect(setCapsuleWeight).not.toHaveBeenCalled();
    });

    it('capsule weight input uses type="text" and inputMode="decimal"', () => {
      usePreferences.setState({ unit: 'capsules', capsuleWeight: 0.5 });
      render(<TaperSetupScreen />);
      const input = screen.getByLabelText(/grams per capsule/i) as HTMLInputElement;
      expect(input.type).toBe('text');
      expect(input.getAttribute('inputmode')).toBe('decimal');
    });
  });

  describe('form submission with configured capsule weight', () => {
    it('uses user-configured capsule weight (not default 0.5) for gram conversion on submit', () => {
      const setTaperPlan = vi.fn();
      // Set capsule weight to 0.3 (not the default 0.5)
      usePreferences.setState({
        unit: 'capsules',
        capsuleWeight: 0.3,
        setTaperPlan,
      });
      render(<TaperSetupScreen />);

      // Enter dose: 10 capsules
      const doseInput = screen.getByLabelText(/current daily dose/i);
      fireEvent.change(doseInput, { target: { value: '10' } });

      // Enter reduction: 1 capsule per week
      const reductionInput = screen.getByLabelText(/weekly reduction/i);
      fireEvent.change(reductionInput, { target: { value: '1' } });

      // Submit
      fireEvent.click(screen.getByRole('button', { name: /start my plan/i }));

      // 10 capsules * 0.3g/capsule = 3g start; 1 capsule * 0.3g/capsule = 0.3g reduction
      expect(setTaperPlan).toHaveBeenCalledWith(
        expect.any(String), // today's date
        3,                  // startGrams: 10 * 0.3
        0.3,                // weeklyReductionGrams: 1 * 0.3
      );
    });
  });

  describe('edit mode (pre-populated from store)', () => {
    it('shows "Save Changes" button instead of "Start My Plan" when editing', () => {
      usePreferences.setState({
        unit: 'grams',
        taperStartGrams: 8,
        weeklyReductionGrams: 0.5,
      });
      render(<TaperSetupScreen editing />);
      expect(screen.getByRole('button', { name: /save changes/i })).toBeDefined();
      expect(screen.queryByRole('button', { name: /start my plan/i })).toBeNull();
    });

    it('pre-populates dose and reduction from store values in grams', () => {
      usePreferences.setState({
        unit: 'grams',
        taperStartGrams: 8,
        weeklyReductionGrams: 0.5,
      });
      render(<TaperSetupScreen editing />);
      const doseInput = screen.getByLabelText(/current daily dose/i) as HTMLInputElement;
      const reductionInput = screen.getByLabelText(/weekly reduction/i) as HTMLInputElement;
      expect(doseInput.value).toBe('8');
      expect(reductionInput.value).toBe('0.5');
    });

    it('does not show "Skip for now" when in edit mode', () => {
      usePreferences.setState({
        unit: 'grams',
        taperStartGrams: 8,
        weeklyReductionGrams: 0.5,
      });
      render(<TaperSetupScreen editing />);
      expect(screen.queryByText(/skip for now/i)).toBeNull();
    });

    it('shows "Edit Your Plan" heading when editing', () => {
      usePreferences.setState({
        unit: 'grams',
        taperStartGrams: 8,
        weeklyReductionGrams: 0.5,
      });
      render(<TaperSetupScreen editing />);
      expect(screen.getByText('Edit Your Plan')).toBeDefined();
    });

    it('calls onClose after saving in edit mode', () => {
      const onClose = vi.fn();
      const setTaperPlan = vi.fn();
      usePreferences.setState({
        unit: 'grams',
        taperStartGrams: 8,
        weeklyReductionGrams: 0.5,
        setTaperPlan,
      });
      render(<TaperSetupScreen editing onClose={onClose} />);
      fireEvent.click(screen.getByRole('button', { name: /save changes/i }));
      expect(setTaperPlan).toHaveBeenCalled();
      expect(onClose).toHaveBeenCalled();
    });
  });
});
