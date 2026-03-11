'use client';

interface GradientSliderProps {
  value: number;
  onChange: (v: number) => void;
  colors: string[];
  min?: number;
  max?: number;
  step?: number;
  'aria-label': string;
}

export function GradientSlider({
  value,
  onChange,
  colors,
  min = 0,
  max = 1,
  step = 0.01,
  'aria-label': ariaLabel,
}: GradientSliderProps) {
  const gradient = `linear-gradient(to right, ${colors.join(', ')})`;

  return (
    <input
      type="range"
      className="gradient-slider w-full"
      style={{ background: gradient }}
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      aria-label={ariaLabel}
    />
  );
}
