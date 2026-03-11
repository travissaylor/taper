import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { GradientSlider } from './GradientSlider';

const defaultProps = {
  value: 0.5,
  onChange: vi.fn(),
  colors: ['#ef4444', '#eab308', '#22c55e'],
  'aria-label': 'Mood slider',
};

describe('GradientSlider', () => {
  it('renders an input[type=range] element', () => {
    render(<GradientSlider {...defaultProps} />);
    const input = screen.getByRole('slider');
    expect(input).toBeInTheDocument();
    expect(input.tagName).toBe('INPUT');
    expect(input).toHaveAttribute('type', 'range');
  });

  it('sets min, max, step attributes with defaults (0, 1, 0.01)', () => {
    render(<GradientSlider {...defaultProps} />);
    const input = screen.getByRole('slider');
    expect(input).toHaveAttribute('min', '0');
    expect(input).toHaveAttribute('max', '1');
    expect(input).toHaveAttribute('step', '0.01');
  });

  it('applies background style with linear-gradient from colors array', () => {
    render(<GradientSlider {...defaultProps} />);
    const input = screen.getByRole('slider');
    expect(input).toHaveStyle({
      background: 'linear-gradient(to right, #ef4444, #eab308, #22c55e)',
    });
  });

  it('has aria-label attribute matching the provided prop', () => {
    render(<GradientSlider {...defaultProps} />);
    const input = screen.getByRole('slider');
    expect(input).toHaveAttribute('aria-label', 'Mood slider');
  });

  it('calls onChange with parsed float when value changes', () => {
    const onChange = vi.fn();
    render(<GradientSlider {...defaultProps} onChange={onChange} />);
    const input = screen.getByRole('slider');
    fireEvent.change(input, { target: { value: '0.75' } });
    expect(onChange).toHaveBeenCalledWith(0.75);
  });

  it('works with custom min/max/step (e.g., min=0, max=10, step=1)', () => {
    render(
      <GradientSlider
        {...defaultProps}
        min={0}
        max={10}
        step={1}
        value={5}
      />
    );
    const input = screen.getByRole('slider');
    expect(input).toHaveAttribute('min', '0');
    expect(input).toHaveAttribute('max', '10');
    expect(input).toHaveAttribute('step', '1');
  });
});
