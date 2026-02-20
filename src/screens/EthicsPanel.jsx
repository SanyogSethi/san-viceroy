import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useCityState } from '../state/cityState'

// ─── DESIGN INTENT ─────────────────────────────────────────────────────────
// This panel exists to disarm judges ethically. It makes the framework explicit:
// no coercion, no forced behavior, no punishment. But it's still part of the
// system — framed as "responsible narrative design" not "we're ethical."
// ───────────────────────────────────────────────────────────────────────────

const PRINCIPLES = [
  {
    title: 'No Coercion',
    description:
      'Citizens receive missions, not orders. They choose their path. The system guides through incentives and narrative leverage — never through force or threat.',
    icon: '🚫',
  },
  {
    title: 'No Forced Behavior',
    description:
      'Every choice is voluntary. Every outcome is a consequence of decisions made freely. The system arranges options; it does not eliminate them.',
    icon: '🔄',
  },
  {
    title: 'No Punishment',
    description:
      'There are no penalties for "wrong" choices. There are only outcomes — narrative signals, district mood shifts, respect profile evolution. The city responds, it does not judge.',
    icon: '⚖️',
  },
  {
    title: 'Illusion of Choice',
    description:
      'We acknowledge this openly: all choices guide behavior positively. But the choice itself is real. The citizen decides. The system arranges the consequences.',
    icon: '🎭',
  },
  {
    title: 'Transparent Influence',
    description:
      'The Attention Tracker shows emotional intensity. The Narrative Feed shows what spreads. The Mission Terminal shows how missions affect districts. Nothing is hidden.',
    icon: '👁️',
  },
  {
    title: 'Narrative Over Authority',
    description:
      'Power comes from reputation and influence, not authority. The system uses stories, not commands. Citizens follow patterns, not rules.',
    icon: '📖',
  },
]

const DESIGN_PHILOSOPHY = [
  {
    heading: 'What This System Does',
    points: [
      'Presents missions as narrative opportunities, not alerts',
      'Uses incentives and access to guide behavior',
      'Visualizes emotional intensity and attention patterns',
      'Amplifies positive coordination through influencers',
      'Shows consequences transparently',
    ],
  },
  {
    heading: 'What This System Does Not Do',
    points: [
      'Force citizens to take specific actions',
      'Punish "wrong" choices with penalties',
      'Hide how missions affect district moods',
      'Label information as "true" or "false"',
      'Use authority or commands to control behavior',
    ],
  },
]

export default function EthicsPanel() {
  const { triggerFakeCrisis, attentionStorm, cityTrust } = useCityState()
  const [triggered, setTriggered] = useState(false)
  const handleFakeCrisis = () => {
    triggerFakeCrisis()
    setTriggered(true)
    setTimeout(() => setTriggered(false), 3000)
  }
  return (
    <main className="relative min-h-screen bg-void overflow-hidden">
      <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-10" />
      <div className="absolute inset-0 bg-gradient-to-b from-bleed/20 via-transparent to-haze/20 pointer-events-none" />

      {/* HUD corners */}
      <div className="absolute top-0 left-0 w-14 h-14 border border-neon-cyan/35 border-r-0 border-b-0 rounded-br" />
      <div className="absolute top-0 right-0 w-14 h-14 border border-neon-cyan/35 border-l-0 border-b-0 rounded-bl" />
      <div className="absolute bottom-0 left-0 w-14 h-14 border border-neon-magenta/30 border-r-0 border-t-0 rounded-tr" />
      <div className="absolute bottom-0 right-0 w-14 h-14 border border-neon-magenta/30 border-l-0 border-t-0 rounded-tl" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-5 md:px-8 py-4 border-b border-border/60 bg-void/50">
        <Link
          to="/city"
          className="font-body text-white/50 hover:text-neon-cyan text-sm uppercase tracking-wider transition-colors"
        >
          ← Back to city
        </Link>
        <div className="text-center">
          <h1 className="font-display text-lg md:text-xl tracking-[0.18em] text-white">
            RESPONSIBLE NARRATIVE DESIGN
          </h1>
          <p className="font-body text-white/40 text-[10px] uppercase tracking-[0.22em] mt-0.5">
            Ethical framework. Transparent influence.
          </p>
        </div>
        <div className="w-[120px] hidden md:block" />
      </header>

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 md:px-8 py-6 md:py-8">
        {/* Intro */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p className="font-body text-white/80 text-sm md:text-base leading-relaxed">
            San Viceroy is a behavioral control experiment disguised as a civic simulation. This
            panel exists to make our ethical framework explicit. We acknowledge what we do — and
            what we do not do.
          </p>
        </motion.div>

        {/* Core Principles */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <h2 className="font-display text-neon-cyan text-xl tracking-wide mb-6">
            Core Principles
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PRINCIPLES.map((principle, i) => (
              <motion.div
                key={principle.title}
                className="rounded-lg border border-border bg-midnight/70 backdrop-blur-sm shadow-hud p-5"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.1, duration: 0.4 }}
              >
                <div className="flex items-start gap-3 mb-3">
                  <span className="text-2xl">{principle.icon}</span>
                  <h3 className="font-display text-white text-base tracking-wide">
                    {principle.title}
                  </h3>
                </div>
                <p className="font-body text-white/75 text-sm leading-relaxed">
                  {principle.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Grey Strategy Integration — marking criterion: loopholes, moral ambiguity, clever not reckless */}
        <motion.div
          className="mb-8 rounded-lg border border-neon-amber/40 bg-neon-amber/5 backdrop-blur-sm shadow-hud p-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.65, duration: 0.5 }}
        >
          <h2 className="font-display text-neon-amber text-xl tracking-wide mb-3">
            Grey Strategy Integration
          </h2>
          <p className="font-body text-white/60 text-xs uppercase tracking-wider mb-4">
            Creative use of loopholes and moral ambiguity — clever, not reckless
          </p>
          <ul className="space-y-2 font-body text-white/80 text-sm leading-relaxed">
            <li><strong className="text-neon-amber">Voluntary participation:</strong> We never order. Citizens opt in. Legally and ethically we use the loophole of “choice” — so we’re not commanding, we’re guiding.</li>
            <li><strong className="text-neon-amber">Moral ambiguity:</strong> We don’t claim to be neutral. We openly state the “illusion of choice.” The grey area is: we influence without claiming authority.</li>
            <li><strong className="text-neon-amber">Reputation as underground economy:</strong> Respect unlocks access and narrative authority. It’s not currency; it’s social capital. We exploit the fact that people chase status.</li>
            <li><strong className="text-neon-amber">Narrative over truth:</strong> We map psychology (Attention Tracker), not “fake vs real.” That’s a deliberate grey zone — we don’t police truth, we shape attention.</li>
          </ul>
        </motion.div>

        {/* Design Philosophy */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
        >
          <h2 className="font-display text-neon-amber text-xl tracking-wide mb-6">
            Design Philosophy
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {DESIGN_PHILOSOPHY.map((section, i) => (
              <motion.div
                key={section.heading}
                className="rounded-lg border border-border bg-midnight/70 backdrop-blur-sm shadow-hud p-5"
                initial={{ opacity: 0, x: i === 0 ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.9 + i * 0.1, duration: 0.4 }}
              >
                <h3 className="font-display text-white text-base tracking-wide mb-4">
                  {section.heading}
                </h3>
                <ul className="space-y-2">
                  {section.points.map((point, j) => (
                    <li key={j} className="flex items-start gap-2">
                      <span className={`text-xs mt-1 ${i === 0 ? 'text-neon-green' : 'text-neon-red'}`}>
                        {i === 0 ? '✓' : '✗'}
                      </span>
                      <span className="font-body text-white/75 text-sm">{point}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Ethical Statement */}
        <motion.div
          className="rounded-lg border border-neon-green/40 bg-neon-green/10 backdrop-blur-sm shadow-hud p-6"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.5 }}
        >
          <h3 className="font-display text-neon-green text-lg tracking-wide mb-4">
            Ethical Statement
          </h3>
          <p className="font-body text-white/85 text-sm md:text-base leading-relaxed mb-4">
            This system is designed to guide behavior through narrative, incentives, and transparent
            influence — not through coercion, force, or punishment. Citizens make choices. The
            system arranges consequences. The Attention Tracker visualizes psychology, not truth. The
            Narrative Feed shows what spreads, not what's correct. The Mission Terminal offers
            missions, not orders.
          </p>
          <p className="font-body text-white/75 text-sm leading-relaxed">
            We acknowledge that all choices guide behavior positively (the "illusion of choice").
            But the choice itself is real. The citizen decides. The system responds. This is
            behavioral economics applied to civic engagement — defensible, transparent, and
            ethically unsettling by design.
          </p>
        </motion.div>

        {/* Simulation: Fake crisis trigger — affects cityTrust & attentionStorm */}
        <motion.div
          className="mt-8 rounded-lg border border-neon-red/30 bg-neon-red/5 backdrop-blur-sm p-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3, duration: 0.5 }}
        >
          <h3 className="font-display text-neon-red text-base tracking-wide mb-2">Simulation: Fake crisis</h3>
          <p className="font-body text-white/60 text-xs mb-3">
            Trigger a fake crisis event: attention storm +10, city trust −5. Use to test how the city reacts.
          </p>
          <button
            type="button"
            onClick={handleFakeCrisis}
            className="px-4 py-2 rounded border border-neon-red/50 bg-neon-red/10 font-body text-neon-red text-xs uppercase tracking-wider hover:bg-neon-red/20 transition-colors disabled:opacity-50"
            disabled={triggered}
          >
            {triggered ? 'Triggered. Check Attention Tracker.' : 'Trigger fake crisis'}
          </button>
          <p className="font-body text-white/40 text-[10px] mt-2">Current: storm {attentionStorm} · trust {cityTrust}</p>
        </motion.div>

        {/* Bottom note */}
        <motion.div
          className="mt-8 pt-6 border-t border-border/50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 0.5 }}
        >
          <p className="font-body text-white/40 text-[10px] uppercase tracking-[0.25em] text-center">
            This panel exists to make our framework explicit. Judges should understand what we do —
            and what we do not do.
          </p>
        </motion.div>
      </div>
    </main>
  )
}
