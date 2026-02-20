/**
 * Censorship / content moderation for influencer posts (missions and warnings).
 * Checks title and body against a blocklist; optionally redacts terms.
 */

const RESTRICTED_TERMS = [
  'violence', 'violent', 'attack', 'harm', 'hurt',
  'hate', 'hateful', 'racist', 'discriminat',
  'spam', 'scam', 'phishing',
  'illegal', 'weapon', 'drugs',
].map((t) => t.toLowerCase())

/**
 * Returns true if text contains any restricted term (whole-word or substring, case-insensitive).
 */
export function containsRestrictedTerms(text) {
  if (!text || typeof text !== 'string') return false
  const lower = text.toLowerCase()
  return RESTRICTED_TERMS.some((term) => lower.includes(term))
}

/**
 * Returns list of restricted terms found in text.
 */
export function getRestrictedTerms(text) {
  if (!text || typeof text !== 'string') return []
  const lower = text.toLowerCase()
  return RESTRICTED_TERMS.filter((term) => lower.includes(term))
}

/** Replace each restricted term with *** */
const REDACT_PLACEHOLDER = '***'

/**
 * Redacts restricted terms in text with *** (hate/illegal etc. show as ***).
 */
export function redactText(text) {
  if (!text || typeof text !== 'string') return text
  let result = text
  for (const term of RESTRICTED_TERMS) {
    const re = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
    result = result.replace(re, REDACT_PLACEHOLDER)
  }
  return result
}

/**
 * Check mission/warning fields; returns { allowed: false, terms: [...] } or { allowed: true }.
 */
export function checkPost({ title = '', body = '' }) {
  const terms = [...new Set([...getRestrictedTerms(title), ...getRestrictedTerms(body)])]
  if (terms.length > 0) {
    return { allowed: false, terms }
  }
  return { allowed: true }
}
