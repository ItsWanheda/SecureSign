const USERNAME_MIN = 3;
const USERNAME_MAX = 32;
const EMAIL_MAX = 254;
const PASSWORD_MIN = 12;
const PASSWORD_MAX = 128;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN = /^[A-Za-z0-9._-]+$/;

export interface LoginErrors {
  identifier: string;
  password: string;
}

export interface SignUpFields {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
}

export interface SignUpErrors {
  username?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  acceptedTerms?: string;
}

export function validateEmail(rawValue: string): string {
  const value = rawValue.trim();
  if (!value) return 'Please enter your email address.';
  if (value.length > EMAIL_MAX) return 'That email address is too long.';
  if (!EMAIL_PATTERN.test(value)) return 'Please enter a valid email address.';
  return '';
}

export function validatePassword(rawValue: string): string {
  // Passwords are deliberately not trimmed or normalized.
  if (!rawValue) return 'Please enter a password.';
  if (rawValue.length < PASSWORD_MIN) {
    return 'Password must be at least ' + PASSWORD_MIN + ' characters.';
  }
  if (rawValue.length > PASSWORD_MAX) return 'That password is too long.';
  return '';
}

export function validateLogin(identifier: string, password: string): LoginErrors {
  const normalizedIdentifier = identifier.trim();
  let identifierError = '';

  if (!normalizedIdentifier) {
    identifierError = 'Please enter your email or username.';
  } else if (normalizedIdentifier.length > EMAIL_MAX) {
    identifierError = 'That value is too long.';
  } else if (
    normalizedIdentifier.includes('@') &&
    !EMAIL_PATTERN.test(normalizedIdentifier)
  ) {
    identifierError = 'Please enter a valid email address.';
  }

  let passwordError = '';
  if (!password) passwordError = 'Please enter your password.';
  else if (password.length > PASSWORD_MAX) passwordError = 'That password is too long.';

  return { identifier: identifierError, password: passwordError };
}

export function validateSignUp(fields: SignUpFields): SignUpErrors {
  const errors: SignUpErrors = {};
  const username = fields.username.trim();

  if (!username) errors.username = 'Please choose a username.';
  else if (username.length < USERNAME_MIN) {
    errors.username = 'Username must be at least ' + USERNAME_MIN + ' characters.';
  } else if (username.length > USERNAME_MAX) {
    errors.username = 'Username must be ' + USERNAME_MAX + ' characters or fewer.';
  } else if (!USERNAME_PATTERN.test(username)) {
    errors.username = 'Username contains unsupported characters.';
  }

  const emailError = validateEmail(fields.email);
  if (emailError) errors.email = emailError;

  const passwordError = validatePassword(fields.password);
  if (passwordError) errors.password = passwordError;

  if (!fields.confirmPassword) errors.confirmPassword = 'Please confirm your password.';
  else if (fields.confirmPassword !== fields.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (!fields.acceptedTerms) {
    errors.acceptedTerms = 'You must agree to the Terms of Service and Privacy Policy.';
  }

  return errors;
}
