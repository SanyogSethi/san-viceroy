/**
 * Client-side censorship check for influencer warnings (same logic as server).
 * Keeps list in sync with server/utils/censor.js for consistent moderation.
 */

const RESTRICTED_TERMS = [
  'violence', 'violent', 'attack', 'harm', 'hurt',
  'hate', 'hateful', 'racist', 'discriminat',
  'spam', 'scam', 'phishing',
  'illegal', 'weapon', 'drugs',
].map((t) => t.toLowerCase())

export function containsRestrictedTerms(text) {
  if (!text || typeof text !== 'string') return false
  const lower = text.toLowerCase()
  return RESTRICTED_TERMS.some((term) => lower.includes(term))
}

export function getRestrictedTerms(text) {
  if (!text || typeof text !== 'string') return []
  const lower = text.toLowerCase()
  return RESTRICTED_TERMS.filter((term) => lower.includes(term))
}

/** Replaces restricted terms with *** (same as server). */
export function redactText(text) {
  if (!text || typeof text !== 'string') return text
  let result = text
  for (const term of RESTRICTED_TERMS) {
    const re = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
    result = result.replace(re, '***')
  }
  return result
}
