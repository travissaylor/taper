import { describe, it, expect } from 'vitest';
import { sanitizeDecimalInput, convertAmount } from './inputUtils';

describe('sanitizeDecimalInput', () => {
  it('returns valid decimal string unchanged', () => {
    expect(sanitizeDecimalInput('12.3')).toBe('12.3');
  });

  it('keeps first dot only when multiple dots present', () => {
    expect(sanitizeDecimalInput('12.3.4')).toBe('12.34');
  });

  it('strips non-numeric characters except decimal point', () => {
    expect(sanitizeDecimalInput('abc1.2')).toBe('1.2');
  });

  it('returns empty string for empty input', () => {
    expect(sanitizeDecimalInput('')).toBe('');
  });
});

describe('convertAmount', () => {
  it('converts grams to capsules (dropping trailing .0)', () => {
    expect(convertAmount('4.5', 'grams', 'capsules', 0.5)).toBe('9');
  });

  it('converts capsules to grams', () => {
    expect(convertAmount('9', 'capsules', 'grams', 0.5)).toBe('4.5');
  });

  it('converts grams to capsules with decimal result', () => {
    expect(convertAmount('3.2', 'grams', 'capsules', 0.5)).toBe('6.4');
  });

  it('returns empty string for empty input', () => {
    expect(convertAmount('', 'grams', 'capsules', 0.5)).toBe('');
  });

  it('returns "0" for zero input', () => {
    expect(convertAmount('0', 'grams', 'capsules', 0.5)).toBe('0');
  });

  it('returns original value for NaN input', () => {
    expect(convertAmount('abc', 'grams', 'capsules', 0.5)).toBe('abc');
  });
});
