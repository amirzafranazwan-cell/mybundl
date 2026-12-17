// Password rules for MyBundl.
// Used by BOTH the sign-up page (live checklist) and the server (final check),
// so the two can never disagree. Change the rules here only.

export const MIN_LENGTH = 8
export const MAX_LENGTH = 64

// Special characters we accept. This is the common set most websites allow.
// Spaces, quotes, < > \ / ` and similar are not allowed, because they often
// cause problems when copied, typed on phones, or passed between systems.
export const SPECIAL_CHARS = '!@#$%^&*()-_+=?.'

const escapeForClass = (s) => s.replace(/[\\\]\-^]/g, '\\$&')
const SPECIAL_RE = new RegExp('[' + escapeForClass(SPECIAL_CHARS) + ']')
const ALLOWED_RE = new RegExp('^[A-Za-z0-9' + escapeForClass(SPECIAL_CHARS) + ']*$')

// Each rule: an id, the text shown to the user, and a test.
export const PASSWORD_RULES = [
  {id: 'length', label: MIN_LENGTH + ' to ' + MAX_LENGTH + ' characters',
    test: (p) => p.length >= MIN_LENGTH && p.length <= MAX_LENGTH},
  {id: 'lower', label: 'A lowercase letter (a-z)', test: (p) => /[a-z]/.test(p)},
  {id: 'upper', label: 'An uppercase letter (A-Z)', test: (p) => /[A-Z]/.test(p)},
  {id: 'number', label: 'A number (0-9)', test: (p) => /[0-9]/.test(p)},
  {id: 'special', label: 'A special character (' + SPECIAL_CHARS.split('').join(' ') + ')', test: (p) => SPECIAL_RE.test(p)},
  {id: 'allowed', label: 'No spaces or other symbols', test: (p) => p.length > 0 && ALLOWED_RE.test(p)}
]

// Returns the list of rules the password does NOT meet (empty = good).
export const failedRules = (password) =>
  PASSWORD_RULES.filter(r => !r.test(password || ''))

// One message for the server to send back, or '' if the password is fine.
export const passwordError = (password) => {
  const failed = failedRules(password)
  if (!failed.length) return ''
  return 'Password needs: ' + failed.map(r => r.label.charAt(0).toLowerCase() + r.label.slice(1)).join('; ') + '.'
}

// 0-4 strength score for the meter (rules met, plus a bonus for length).
export const strength = (password) => {
  const p = password || ''
  if (!p) return 0
  const met = PASSWORD_RULES.length - failedRules(p).length
  let score = met >= PASSWORD_RULES.length ? 3 : met >= 4 ? 2 : met >= 2 ? 1 : 0
  if (score === 3 && p.length >= 12) score = 4
  return score
}
