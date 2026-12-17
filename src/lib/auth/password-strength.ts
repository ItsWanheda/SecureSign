export interface PasswordStrength {
  level: 0 | 1 | 2 | 3 | 4;
  label: string;
}

export function calculatePasswordStrength(password: string): PasswordStrength {
  if (!password) return { level: 0, label: 'Enter a password' };

  let score = 0;
  if (password.length >= 12) score += 1;
  if (password.length >= 16) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 2) return { level: 1, label: 'Weak password' };
  if (score <= 4) return { level: 2, label: 'Moderate password' };
  if (score === 5) return { level: 3, label: 'Strong password' };
  return { level: 4, label: 'Very strong password' };
}
