import { describe, expect, it } from 'vitest';
import { calculatePasswordStrength } from './password-strength';

describe('calculatePasswordStrength', () => {
  it('returns an empty state for an empty password', () => {
    expect(calculatePasswordStrength('')).toEqual({
      level: 0,
      label: 'Enter a password'
    });
  });

  it('returns a stronger rating for a longer mixed passphrase', () => {
    expect(calculatePasswordStrength('A-long-passphrase-2026').level).toBe(4);
  });

  it('does not classify a short password as strong', () => {
    expect(calculatePasswordStrength('short').level).toBe(1);
  });
});
