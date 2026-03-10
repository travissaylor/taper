/**
 * Pure numpad state logic.
 * Manages a string-based numeric input value.
 */

const MAX_LENGTH = 6;

/**
 * Apply a numpad key press to the current string value.
 * Returns the new value string.
 *
 * @param current - The current numeric string (e.g. "4.5")
 * @param key - The key pressed: a digit "0"-"9", ".", or "backspace"
 */
export function applyNumpadKey(current: string, key: string): string {
  if (key === 'backspace') {
    return current.slice(0, -1);
  }

  if (key === '.') {
    // No double decimal
    if (current.includes('.')) return current;
    return current + '.';
  }

  // Digit key
  const digit = key;

  // No leading double zero: "0" + "0" stays "0"
  if (current === '0' && digit === '0') return current;

  // Replace leading zero with digit: "0" + "5" = "5"
  if (current === '0' && digit !== '0') return digit;

  // Enforce max length
  if (current.length >= MAX_LENGTH) return current;

  return current + digit;
}
