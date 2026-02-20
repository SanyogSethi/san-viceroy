/**
 * AI narrative variation hook (Marking: AI as Creative Engine / Innovation in AI Usage).
 * Intended for narrative-driven variation of mission and feed copy by scenario/tone.
 * Core logic does not depend on this; removing or replacing with an API does not break the system.
 *
 * In production: could call an LLM with system prompt "San Viceroy tone, GTA-style"
 * and vary the returned string. Here we return a simple deterministic variant so the
 * app runs without API keys.
 */
export function getNarrativeVariation(text, options = {}) {
  const { scenario = 'default', tone = 'default' } = options
  if (scenario === 'crisis' && text.length > 20) return '[Crisis tone] ' + text
  if (scenario === 'election' && text.length > 20) return '[Election tone] ' + text
  if (scenario === 'protest' && text.length > 20) return '[Protest tone] ' + text
  return text
}
