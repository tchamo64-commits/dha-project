/**
 * Validation rules from SRS section 6.2 / FR-006..FR-008.
 * Every validator returns null when valid, or a clear, actionable message (NF-012).
 */

export type Validator<T = string> = (value: T) => string | null;

export function validateAge(input: string | number): string | null {
  const age = typeof input === 'number' ? input : Number(input);
  if (input === '' || Number.isNaN(age)) return 'Enter your age in years.';
  if (!Number.isInteger(age)) return 'Age must be a whole number of years.';
  if (age < 18) return 'You must be at least 18 years old to use DHA.';
  if (age > 120) return 'Enter an age between 18 and 120.';
  return null;
}

export function validateHeight(input: string | number): string | null {
  const height = typeof input === 'number' ? input : Number(input);
  if (input === '' || Number.isNaN(height)) return 'Enter your height in centimetres.';
  if (height < 50) return 'Height must be at least 50 cm.';
  if (height > 250) return 'Height must be 250 cm or less.';
  return null;
}

export function validateWeight(input: string | number): string | null {
  const weight = typeof input === 'number' ? input : Number(input);
  if (input === '' || Number.isNaN(weight)) return 'Enter your weight in kilograms.';
  if (weight < 30) return 'Weight must be at least 30 kg.';
  if (weight > 300) return 'Weight must be 300 kg or less.';
  return null;
}

export function validateIncome(input: string | number): string | null {
  const amount = typeof input === 'number' ? input : Number(input);
  if (input === '' || Number.isNaN(amount)) return 'Enter your monthly income or allowance.';
  if (amount < 0) return 'Income cannot be negative.';
  if (amount > 100_000_000) return 'That value looks too large — check the amount.';
  return null;
}

export function validateEmail(email: string): string | null {
  const value = email.trim();
  if (!value) return 'Enter your email address.';
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!re.test(value)) return 'Enter a valid email, e.g. name@example.com.';
  return null;
}

export function validateName(name: string): string | null {
  const value = name.trim();
  if (value.length < 2) return 'Enter your full name (at least 2 characters).';
  if (value.length > 80) return 'Name is too long.';
  return null;
}

export function validatePassword(password: string): string | null {
  if (password.length < 8) return 'Use at least 8 characters.';
  if (!/[A-Za-z]/.test(password)) return 'Include at least one letter.';
  if (!/[0-9]/.test(password)) return 'Include at least one number.';
  return null;
}

export function validatePasswordConfirmation(password: string, confirmation: string): string | null {
  if (!confirmation) return 'Re-enter your password.';
  if (password !== confirmation) return 'Passwords do not match.';
  return null;
}

export function validateOtp(code: string): string | null {
  if (!/^\d{6}$/.test(code.trim())) return 'Enter the 6-digit verification code.';
  return null;
}

export function passwordStrength(password: string): { score: 0 | 1 | 2 | 3 | 4; label: string } {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password)) score++;
  const labels = ['Very weak', 'Weak', 'Fair', 'Strong', 'Very strong'] as const;
  return { score: Math.min(score, 4) as 0 | 1 | 2 | 3 | 4, label: labels[Math.min(score, 4)] };
}

/** Runs a map of validators and returns the first error (or null). */
export function runValidators(
  entries: Array<[string | null, string?]>
): Record<string, string> | null {
  const errors: Record<string, string> = {};
  for (const [message, field] of entries) {
    if (message && field) errors[field] = message;
  }
  return Object.keys(errors).length ? errors : null;
}
