// Mirrors passwordProblem in backend/src/features/auth/auth.validation.js; keep the two in step.
// The server is the one that decides; these rules only let the form answer as you type.
export const PASSWORD_RULES = [
  { id: 'length', label: 'At least 10 characters', test: (p) => p.length >= 10 },
  {
    id: 'case',
    label: 'Upper and lower case letters',
    test: (p) => /[a-z]/.test(p) && /[A-Z]/.test(p),
  },
  { id: 'number', label: 'A number', test: (p) => /\d/.test(p) },
  { id: 'symbol', label: 'A symbol, like ! or #', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

const MESSAGES = {
  length: 'Use at least 10 characters',
  case: 'Mix upper and lower case letters',
  number: 'Add a number',
  symbol: 'Add a symbol, like ! or #',
};

// The first rule a password breaks, in the server's wording, or null.
export function passwordProblem(password, email = '') {
  if (password.length > 128) return 'Use 128 characters or fewer';
  const broken = PASSWORD_RULES.find((rule) => !rule.test(password));
  if (broken) return MESSAGES[broken.id];
  const name = email.split('@')[0].toLowerCase();
  if (name.length >= 3 && password.toLowerCase().includes(name)) {
    return 'Keep your email out of your password';
  }
  return null;
}
