import { describe, expect, it } from 'vitest';
import { validateLogin, validateSignUp } from './validators';

describe('validateLogin', () => {
  it('accepts a username and does not normalize password characters', () => {
    expect(validateLogin('user.name', '  correct horse battery  ')).toEqual({
      identifier: '',
      password: ''
    });
  });

  it('rejects empty credentials', () => {
    expect(validateLogin('', '')).toEqual({
      identifier: 'Please enter your email or username.',
      password: 'Please enter your password.'
    });
  });

  it('validates email-like identifiers', () => {
    expect(validateLogin('not-an-email@', 'password')).toMatchObject({
      identifier: 'Please enter a valid email address.'
    });
  });
});

describe('validateSignUp', () => {
  const validFields = {
    username: 'secure_user',
    email: 'user@example.com',
    password: 'A-long-passphrase-2026',
    confirmPassword: 'A-long-passphrase-2026',
    acceptedTerms: true
  };

  it('accepts valid registration details', () => {
    expect(validateSignUp(validFields)).toEqual({});
  });

  it('rejects usernames outside the allowed format', () => {
    expect(validateSignUp({ ...validFields, username: 'ab' })).toHaveProperty('username');
  });

  it('rejects mismatched passwords and missing consent', () => {
    expect(
      validateSignUp({
        ...validFields,
        confirmPassword: 'different-password',
        acceptedTerms: false
      })
    ).toMatchObject({
      confirmPassword: 'Passwords do not match.',
      acceptedTerms: 'You must agree to the Terms of Service and Privacy Policy.'
    });
  });
});
