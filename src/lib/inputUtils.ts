import type { Unit } from './store';

/**
 * Sanitizes a text input value to allow only digits and a single decimal point.
 * Strips all non-numeric characters except '.', and keeps only the first dot.
 */
export function sanitizeDecimalInput(value: string): string {
  const filtered = value.replace(/[^\d.]/g, '');
  const parts = filtered.split('.');
  if (parts.length > 2) {
    // More than one dot — keep first dot only
    return parts[0] + '.' + parts.slice(1).join('');
  }
  return filtered;
}

/**
 * Converts an amount string between 'grams' and 'capsules'.
 * Formula: grams-to-capsules = value / capsuleWeight
 *          capsules-to-grams = value * capsuleWeight
 * Rounds to 1 decimal, drops trailing .0 (e.g. "9.0" → "9").
 * Returns the original value unchanged if empty, zero (returns "0"), or NaN.
 */
export function convertAmount(
  value: string,
  fromUnit: Unit,
  toUnit: Unit,
  capsuleWeight: number
): string {
  if (value === '') return '';

  const num = parseFloat(value);
  if (isNaN(num)) return value;

  if (num === 0) return '0';

  if (fromUnit === toUnit) return value;

  let converted: number;
  if (fromUnit === 'grams' && toUnit === 'capsules') {
    converted = num / capsuleWeight;
  } else {
    converted = num * capsuleWeight;
  }

  // Round to 1 decimal, drop trailing .0
  const rounded = Math.round(converted * 10) / 10;
  return String(rounded % 1 === 0 ? Math.round(rounded) : rounded);
}
