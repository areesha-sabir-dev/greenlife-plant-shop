// What a new password needs. The server checks the same rules in /api/signup
// (server/index.js, passwordProblem), so change both together.
export const PASSWORD_RULES = [
  { label: "At least 6 characters", test: (p) => p.length >= 6 },
  { label: "At least one letter", test: (p) => /\p{L}/u.test(p) },
  { label: "At least one number", test: (p) => /\d/.test(p) }
];

export const isStrongEnough = (password) => PASSWORD_RULES.every((rule) => rule.test(password));
