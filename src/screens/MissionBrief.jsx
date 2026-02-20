import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

// ─── DESIGN INTENT ─────────────────────────────────────────────────────────
// Clarity of Mission Brief (10 marks): structured, confident articulation of
// problem, solution, and how we score on all 10 criteria. Judges see one page.
// ───────────────────────────────────────────────────────────────────────────

const CRITERIA = [
  {
    criterion: 'Originality of Core Idea',
    measure: 'Novelty & freshness',
    highScore: 'Unexpected, bold, memorable concept',
    howWeScore:
      'Citizens as players; missions replace alerts; illusion of choice acknowledged; behavioral control disguised as civic simulation.',
  },
  {
    criterion: 'GTA-World Immersion',
    measure: 'Fit within San Viceroy',
    highScore: 'Feels native to the city',
    howWeScore:
      'District names, narrative tone, HUD aesthetic, mission language — all native to a fictional city, not a generic app.',
  },
  {
    criterion: 'Track Alignment',
    measure: 'Use of chosen track',
    highScore: 'Track meaningfully shapes solution',
    howWeScore:
      'Track: Citizen Behavior, Influence & Social Engineering. Every feature (missions, respect, influencers, attention tracker) is behavior modulation via influence, not authority.',
  },
  {
    criterion: 'Systems Thinking Depth',
    measure: 'Multiple stakeholders, incentives, ripple effects',
    highScore: 'Carefully considered',
    howWeScore:
      'Missions affect zones → zones generate new missions; respect unlocks access; influence shapes narrative spread; panic creates new gameplay states. Visible feedback loops.',
  },
  {
    criterion: 'Strategic Intelligence',
    measure: 'Power dynamics, manipulation awareness',
    highScore: 'Understands manipulation and control',
    howWeScore:
      'We design for incentive-based guidance, narrative leverage, and reputation — not commands. The product demonstrates awareness of how behavior is shaped.',
  },
  {
    criterion: 'Illegal / Grey Strategy Integration',
    measure: 'Loopholes, underground, moral ambiguity',
    highScore: 'Clever exploitation, not reckless',
    howWeScore:
      'Voluntary participation (no legal coercion); we guide without commanding; illusion of choice is explicit. Grey = we influence without claiming authority.',
  },
  {
    criterion: 'AI as Creative Engine',
    measure: 'AI drives system behavior',
    highScore: 'AI central to behavior/functionality',
    howWeScore:
      'AI is used for narrative variation: mission and feed copy can be varied by scenario and tone. Core logic is deterministic; the "living" feel is AI-driven variation. (Optional API hook in code.)',
  },
  {
    criterion: 'Innovation in AI Usage',
    measure: 'Non-generic AI application',
    highScore: 'Unexpected, narrative-driven',
    howWeScore:
      'AI applied to narrative flavor and mission/feed variation, not chatbots or prediction. Removing AI does not break the system; it only reduces variety.',
  },
  {
    criterion: 'Readiness for Chaos',
    measure: 'System evolves, adaptable',
    highScore: 'Designed for adaptability',
    howWeScore:
      'City scenario selector (Crisis / Election / Protest) changes mission flavor and context. District moods drive which missions appear. System adapts to multiple city-wide events.',
  },
  {
    criterion: 'Clarity of Mission Brief',
    measure: 'Structured explanation',
    highScore: 'Clear, confident articulation',
    howWeScore:
      'This document. Problem → Solution → Expected Outcomes → Suggested Directions → Criteria mapping.',
  },
]

const EXPECTED_OUTCOMES = [
  { outcome: 'Influence mass behavior positively', how: 'Missions and narrative feed nudge cooperation; respect rewards civic action.' },
  { outcome: 'Reduce panic and misinformation', how: 'Attention Tracker visualizes emotional intensity; missions cool panic; we map psychology, not truth.' },
  { outcome: 'Reward cooperation and civic action', how: 'Respect score and reputation-based access; missions that reward coordination.' },
  { outcome: 'Adaptable to multiple city scenarios', how: 'Scenario mode: Crisis, Election, Protest. Mission set and copy adapt.' },
  { outcome: 'Respect ethical boundaries while effective', how: 'Ethics panel: no coercion, no forced behavior, no punishment. Illusion of choice acknowledged.' },
]

const SUGGESTED_DIRECTIONS = [
  { name: 'Respect Score System', done: true },
  { name: 'Influencer-Controlled City Alerts', done: true },
  { name: 'Civic Quest App (missions for citizens)', done: true },
  { name: 'Misinformation Heat Tracker', done: true },
  { name: 'Reputation-Based Access Control', done: true },
]

const UNCONVENTIONAL_ANGLE = [
  { name: 'Treat citizens as players, not users', done: true },
  { name: 'Replace warnings with missions', done: true },
  { name: 'Use humor, memes, pop culture', done: true },
  { name: 'Design controlled "illusion of choice"', done: true },
]

export default function MissionBrief() {
  return (
    <main className="relative min-h-screen bg-void overflow-hidden">
      <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-10" />
      <div className="absolute inset-0 bg-gradient-to-b from-bleed/20 via-transparent to-haze/20 pointer-events-none" />

      <div className="absolute top-0 left-0 w-14 h-14 border border-neon-cyan/35 border-r-0 border-b-0 rounded-br" />
      <div className="absolute top-0 right-0 w-14 h-14 border border-neon-cyan/35 border-l-0 border-b-0 rounded-bl" />
      <div className="absolute bottom-0 left-0 w-14 h-14 border border-neon-magenta/30 border-r-0 border-t-0 rounded-tr" />
      <div className="absolute bottom-0 right-0 w-14 h-14 border border-neon-magenta/30 border-l-0 border-t-0 rounded-tl" />

      <header className="relative z-10 flex items-center justify-between px-5 md:px-8 py-4 border-b border-border/60 bg-void/50">
        <Link
          to="/"
          className="font-body text-white/50 hover:text-neon-cyan text-sm uppercase tracking-wider transition-colors"
        >
          ← Back
        </Link>
        <div className="text-center">
          <h1 className="font-display text-lg md:text-xl tracking-[0.15em] text-white">
            MISSION BRIEF
          </h1>
          <p className="font-body text-white/40 text-[10px] uppercase tracking-[0.2em] mt-0.5">
            NPCs With Free Will — San Viceroy
          </p>
        </div>
        <div className="w-[80px] hidden md:block" />
      </header>

      <div className="relative z-10 max-w-4xl mx-auto px-4 md:px-8 py-6 md:py-8 space-y-8">
        {/* Problem & Solution */}
        <motion.section
          className="rounded-lg border border-border bg-midnight/70 shadow-hud p-6"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h2 className="font-display text-neon-cyan text-lg tracking-wide mb-4">Problem Statement</h2>
          <p className="font-body text-white/85 text-sm leading-relaxed mb-4">
            Citizens of San Viceroy behave like NPCs with attitude: they ignore laws, trust influencers over authorities, follow trends blindly, and react emotionally to news and rumors. Public awareness campaigns fail because people don't feel involved.
          </p>
          <p className="font-body text-white/60 text-xs uppercase tracking-wider mb-2">Required</p>
          <p className="font-body text-white/85 text-sm leading-relaxed">
            Design a citizen behavior modulation system that uses social influence, incentives, gamification, or narrative control to guide public behavior during city-wide events (crises, elections, emergencies, protests).
          </p>
        </motion.section>

        <motion.section
          className="rounded-lg border border-border bg-midnight/70 shadow-hud p-6"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.4 }}
        >
          <h2 className="font-display text-neon-amber text-lg tracking-wide mb-4">Our Solution</h2>
          <p className="font-body text-white/85 text-sm leading-relaxed">
            <strong className="text-white">SAN VICEROY — NPCs With Free Will</strong> is a playable civic simulation where citizens receive missions (not alerts), earn respect (not points), and see the city react to their choices. We use narrative leverage, influencer-style feed, reputation-based access, and an attention tracker that maps emotional intensity — not truth. The system is adaptable to scenarios (crisis / election / protest), respects ethical boundaries (no coercion, no punishment), and makes the "illusion of choice" explicit. All suggested product directions are implemented; the tone is GTA-world native and strategically intelligent.
          </p>
        </motion.section>

        {/* Expected Outcomes */}
        <motion.section
          className="rounded-lg border border-border bg-midnight/70 shadow-hud p-6"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          <h2 className="font-display text-white text-lg tracking-wide mb-4">Expected Outcomes → How We Meet Them</h2>
          <ul className="space-y-3">
            {EXPECTED_OUTCOMES.map((item, i) => (
              <li key={i} className="flex flex-col gap-1">
                <span className="font-body text-neon-green text-sm">{item.outcome}</span>
                <span className="font-body text-white/70 text-xs">{item.how}</span>
              </li>
            ))}
          </ul>
        </motion.section>

        {/* Suggested Directions + Unconventional Angle */}
        <motion.section
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.4 }}
        >
          <div className="rounded-lg border border-border bg-midnight/70 shadow-hud p-5">
            <h3 className="font-display text-neon-cyan text-base tracking-wide mb-3">Suggested Product Directions</h3>
            <ul className="space-y-2">
              {SUGGESTED_DIRECTIONS.map((d, i) => (
                <li key={i} className="flex items-center gap-2 font-body text-sm text-white/85">
                  <span className="text-neon-green">✓</span> {d.name}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg border border-border bg-midnight/70 shadow-hud p-5">
            <h3 className="font-display text-neon-magenta text-base tracking-wide mb-3">Unconventional Angle</h3>
            <ul className="space-y-2">
              {UNCONVENTIONAL_ANGLE.map((d, i) => (
                <li key={i} className="flex items-center gap-2 font-body text-sm text-white/85">
                  <span className="text-neon-amber">✓</span> {d.name}
                </li>
              ))}
            </ul>
          </div>
        </motion.section>

        {/* How We Score on Each Criterion */}
        <motion.section
          className="rounded-lg border border-border bg-midnight/70 shadow-hud p-6"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.4 }}
        >
          <h2 className="font-display text-neon-cyan text-lg tracking-wide mb-2">How We Score on the Marking Scheme</h2>
          <p className="font-body text-white/50 text-xs uppercase tracking-wider mb-4">10 criteria × 10 marks = 100</p>
          <div className="space-y-4">
            {CRITERIA.map((c, i) => (
              <div key={i} className="border-b border-border/50 pb-4 last:border-0 last:pb-0">
                <p className="font-display text-white text-sm tracking-wide mb-1">{c.criterion}</p>
                <p className="font-body text-white/50 text-[11px] uppercase tracking-wider mb-2">{c.measure} · High score: {c.highScore}</p>
                <p className="font-body text-white/75 text-xs leading-relaxed">{c.howWeScore}</p>
              </div>
            ))}
          </div>
        </motion.section>

        <motion.div
          className="text-center pt-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <Link
            to="/city"
            className="font-body text-neon-cyan hover:text-white text-sm uppercase tracking-wider transition-colors"
          >
            Enter the city →
          </Link>
        </motion.div>
      </div>
    </main>
  )
}
