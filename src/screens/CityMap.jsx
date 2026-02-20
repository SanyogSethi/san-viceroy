import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { useCityState } from '../state/cityState'
import { getReputationLevel } from '../utils/reputation'

// ─── DESIGN INTENT ─────────────────────────────────────────────────────────
// Clean grid of districts: no overlap, clear hierarchy. Each zone is a card
// with mood-driven accent. HUD-style frame, readable typography, one tap to
// narrative. Feels like a mission select screen, not a messy map.
// ───────────────────────────────────────────────────────────────────────────

// Zones live in shared city state now (so missions can visibly shift moods).

const moodConfig = {
  panic: {
    border: 'border-l-neon-red',
    bg: 'bg-neon-red/10',
    glow: 'shadow-[inset_0_0_30px_rgba(255,51,102,0.08)]',
    animate: 'animate-zone-panic',
    label: 'Tension',
  },
  cooperation: {
    border: 'border-l-neon-green',
    bg: 'bg-neon-green/8',
    glow: 'shadow-[inset_0_0_30px_rgba(0,255,136,0.06)]',
    animate: 'animate-zone-coop',
    label: 'Coordination',
  },
  attention_storm: {
    border: 'border-l-neon-amber',
    bg: 'bg-neon-amber/8',
    glow: 'shadow-[inset_0_0_30px_rgba(255,184,0,0.06)]',
    animate: 'animate-zone-storm',
    label: 'Attention storm',
  },
}

function ZoneCard({ zone, onSelect, index }) {
  const config = moodConfig[zone.mood]
  return (
    <motion.button
      type="button"
      onClick={() => onSelect(zone)}
      className={`
        relative w-full text-left rounded-r-lg border border-border border-l-4
        ${config.border} ${config.bg} ${config.glow} ${config.animate}
        hover:bg-surface/80 transition-colors duration-200
        overflow-hidden
      `}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.35 }}
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      aria-label={`${zone.name}. ${zone.teaser} Tap for full context.`}
    >
      <div className="relative z-10 p-5">
        <p className="font-display text-white text-sm md:text-base tracking-wide mb-1">
          {zone.name}
        </p>
        <p className="font-body text-white/55 text-xs md:text-sm">
          {zone.teaser}
        </p>
      </div>
      <div className="absolute bottom-0 right-0 w-20 h-20 opacity-20 pointer-events-none" aria-hidden>
        <div className={`w-full h-full rounded-tl-full ${zone.mood === 'panic' ? 'bg-neon-red' : zone.mood === 'cooperation' ? 'bg-neon-green' : 'bg-neon-amber'}`} />
      </div>
    </motion.button>
  )
}

function NarrativePanel({ zone, onClose }) {
  if (!zone) return null
  return (
    <motion.div
      className="w-full max-w-lg rounded-lg border border-border bg-charcoal/98 backdrop-blur-md shadow-hud p-6"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 16 }}
      transition={{ type: 'spring', damping: 26, stiffness: 300 }}
    >
      <div className="flex justify-between items-start gap-4 mb-4">
        <div>
          <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-body uppercase tracking-wider ${zone.mood === 'panic' ? 'bg-neon-red/20 text-neon-red' : zone.mood === 'cooperation' ? 'bg-neon-green/20 text-neon-green' : 'bg-neon-amber/20 text-neon-amber'}`}>
            {moodConfig[zone.mood].label}
          </span>
          <h3 className="font-display text-neon-cyan text-lg tracking-wide mt-2">
            {zone.name}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-white/40 hover:text-white font-body text-sm uppercase tracking-wider transition-colors"
          aria-label="Close"
        >
          Close
        </button>
      </div>
      <p className="font-body text-white/88 text-sm md:text-base leading-relaxed">
        {zone.narrative}
      </p>
    </motion.div>
  )
}

export default function CityMap() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { zones: ZONES } = useCityState()
  const [selectedZone, setSelectedZone] = useState(null)

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <main className="relative min-h-screen bg-void overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-20" />
      <div className="absolute inset-0 bg-gradient-to-b from-vice-purple/10 via-transparent to-vice-teal/10 pointer-events-none" />

      {/* HUD corners — Vice City */}
      <div className="absolute top-0 left-0 w-14 h-14 border-2 border-vice-teal/50 border-r-0 border-b-0 rounded-br" />
      <div className="absolute top-0 right-0 w-14 h-14 border-2 border-vice-teal/50 border-l-0 border-b-0 rounded-bl" />
      <div className="absolute bottom-0 left-0 w-14 h-14 border-2 border-vice-pink/40 border-r-0 border-t-0 rounded-tr" />
      <div className="absolute bottom-0 right-0 w-14 h-14 border-2 border-vice-pink/40 border-l-0 border-t-0 rounded-tl" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-5 md:px-8 py-4 border-b border-border/60 bg-void/50">
        <Link
          to="/"
          className="font-body text-white/50 hover:text-neon-cyan text-sm uppercase tracking-wider transition-colors"
        >
          ← Exit city
        </Link>
        <div className="text-center">
          <h1 className="font-display-vice text-xl md:text-2xl tracking-[0.15em] text-white">
            LIVE CITY
          </h1>
          <p className="font-body text-white/40 text-[10px] uppercase tracking-[0.2em] mt-0.5">
            San Viceroy — district feed
          </p>
        </div>
        <div className="flex items-center gap-2 md:gap-3 flex-wrap">
          <Link
            to="/missions"
            className="font-body text-white/55 hover:text-neon-amber text-[10px] uppercase tracking-[0.25em] transition-colors"
          >
            Mission terminal
          </Link>
          <Link
            to="/feed"
            className="font-body text-white/55 hover:text-neon-magenta text-[10px] uppercase tracking-[0.25em] transition-colors"
          >
            Narrative feed
          </Link>
          <Link
            to="/attention"
            className="font-body text-white/55 hover:text-neon-red text-[10px] uppercase tracking-[0.25em] transition-colors"
          >
            Attention tracker
          </Link>
          <Link
            to="/ethics"
            className="font-body text-white/55 hover:text-neon-green text-[10px] uppercase tracking-[0.25em] transition-colors"
          >
            Ethics
          </Link>
          <span className="font-body text-white/50 text-[10px] uppercase tracking-wider">
            {user?.role === 'influencer' ? 'Influencer' : (() => {
              const { value, level } = getReputationLevel(user?.reputation ?? 0)
              return <>Citizen · Rep: {value} · {level}</>
            })()}
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="font-body text-white/50 hover:text-neon-amber text-[10px] uppercase tracking-wider transition-colors"
          >
            Log out
          </button>
          <div className="flex items-center gap-1.5 font-body text-neon-green/90 text-[10px] uppercase tracking-widest">
            <span className="w-1.5 h-1.5 rounded-full bg-neon-green animate-pulse" />
            Online
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="relative z-10 px-4 md:px-8 py-6 md:py-8 max-w-5xl mx-auto">
        {user?.role === 'citizen' && (() => {
          const { value, level } = getReputationLevel(user?.reputation ?? 0)
          return (
            <section className="mb-6 rounded-xl border border-vice-teal/30 bg-charcoal/60 backdrop-blur-sm p-4">
              <p className="font-display-vice text-vice-teal text-xs tracking-[0.2em] uppercase mb-2">Citizen profile</p>
              <div className="flex flex-wrap items-center gap-4 font-body text-sm">
                <span className="text-white/80">Reputation: <span className="text-neon-cyan font-semibold">{value}</span></span>
                <span className="text-white/50">·</span>
                <span className="text-white/80">Level: <span className="text-vice-pink font-semibold">{level}</span></span>
              </div>
              <p className="font-body text-white/50 text-xs mt-2 uppercase tracking-wider">
                Complete missions to earn rep. Report fakes to protect the feed.
              </p>
            </section>
          )
        })()}
        <p className="font-body text-white/40 text-xs uppercase tracking-wider mb-6">
          Select a district for context. No raw data — only the story.
        </p>

        {/* Grid: 2 cols mobile, 3 cols desktop — no overlap */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ZONES.map((zone, i) => (
            <ZoneCard
              key={zone.id}
              zone={zone}
              onSelect={setSelectedZone}
              index={i}
            />
          ))}
        </div>

        {/* Legend */}
        <aside className="mt-8 pt-6 border-t border-border/50 flex flex-wrap gap-6 font-body text-[11px] uppercase tracking-wider text-white/40">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-neon-red animate-zone-panic" />
            Tension
          </span>
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-neon-green animate-zone-coop" />
            Coordination
          </span>
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-neon-amber animate-zone-storm" />
            Attention storm
          </span>
        </aside>
      </div>

      {/* Narrative overlay */}
      <AnimatePresence>
        {selectedZone && (
          <>
            <motion.div
              className="fixed inset-0 bg-void/90 backdrop-blur-sm z-20"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedZone(null)}
              aria-hidden
            />
            <div className="fixed inset-0 z-30 flex items-center justify-center p-4 pointer-events-none">
              <div className="pointer-events-auto w-full max-w-lg" onClick={e => e.stopPropagation()}>
                <NarrativePanel
                  zone={selectedZone}
                  onClose={() => setSelectedZone(null)}
                />
              </div>
            </div>
          </>
        )}
      </AnimatePresence>
    </main>
  )
}
