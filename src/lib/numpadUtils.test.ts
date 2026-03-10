import { describe, it, expect } from 'vitest';
import { applyNumpadKey } from './numpadUtils';

describe('applyNumpadKey', () => {
  it('appends a digit to existing value', () => {
    expect(applyNumpadKey('4', '5')).toBe('45');
  });

  it('adds decimal point', () => {
    expect(applyNumpadKey('4', '.')).toBe('4.');
  });

  it('does not add a second decimal point', () => {
    expect(applyNumpadKey('4.5', '.')).toBe('4.5');
  });

  it('backspace removes last character', () => {
    expect(applyNumpadKey('45', 'backspace')).toBe('4');
  });

  it('backspace on empty string returns empty string', () => {
    expect(applyNumpadKey('', 'backspace')).toBe('');
  });

  it('does not allow leading double zero', () => {
    expect(applyNumpadKey('0', '0')).toBe('0');
  });

  it('replaces leading zero when digit is pressed', () => {
    expect(applyNumpadKey('0', '5')).toBe('5');
  });

  it('enforces max 6 character limit', () => {
    expect(applyNumpadKey('999.99', '9')).toBe('999.99');
  });

  it('appends digit when no leading zero issue', () => {
    expect(applyNumpadKey('', '5')).toBe('5');
  });

  it('allows decimal after digits', () => {
    expect(applyNumpadKey('12', '.')).toBe('12.');
  });

  it('allows digits after decimal', () => {
    expect(applyNumpadKey('12.', '5')).toBe('12.5');
  });
});
