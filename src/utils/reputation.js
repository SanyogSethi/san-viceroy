/**
 * Map numeric reputation to a display level (citizen profile).
 */
const TIERS = [
  { min: 0, max: 9, level: 'Rookie' },
  { min: 10, max: 24, level: 'Rising' },
  { min: 25, max: 49, level: 'Trusted' },
  { min: 50, max: 79, level: 'Elite' },
  { min: 80, max: Infinity, level: 'Legend' },
]

export function getReputationLevel(reputation) {
  const rep = Math.max(0, Number(reputation) || 0)
  const tier = TIERS.find((t) => rep >= t.min && rep <= t.max) || TIERS[0]
  return { value: rep, level: tier.level }
}
