import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

// ─── DESIGN INTENT ─────────────────────────────────────────────────────────
// This screen is the first contract with the citizen: you are entering a
// system that watches, guides, and rewards — but never says so outright.
// The grid suggests infrastructure; the glitch suggests instability or control.
// Corner brackets and drifting dots imply observation. The headline reframes
// identity (user → citizen) as a mission briefing, not a welcome message.
// Tone: GTA mission intro. Unsettling because it feels true, not safe.
// ───────────────────────────────────────────────────────────────────────────

/** HUD corner frame — surveillance aesthetic: you're inside a system's viewfinder */
function HUDFrame() {
  const corner = 'w-12 h-12 border border-neon-cyan/40 border-r-0 border-b-0'
  const cornerTR = 'w-12 h-12 border border-neon-cyan/40 border-l-0 border-b-0 top-0 right-0'
  const cornerBL = 'w-12 h-12 border border-neon-magenta/35 border-r-0 border-t-0 bottom-0 left-0'
  const cornerBR = 'w-12 h-12 border border-neon-magenta/35 border-l-0 border-t-0 bottom-0 right-0'
  return (
    <div className="absolute inset-0 pointer-events-none" aria-hidden>
      <motion.div
        className={`absolute top-0 left-0 ${corner}`}
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, delay: 0.2 }}
      />
      <motion.div
        className={`absolute ${cornerTR}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, delay: 0.4 }}
      />
      <motion.div
        className={`absolute ${cornerBL}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, delay: 0.6 }}
      />
      <motion.div
        className={`absolute ${cornerBR}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, delay: 0.8 }}
      />
    </div>
  )
}

/** Drifting dot — implies tracking/lock-on without naming it */
function TrackingDot({ delay = 0, x = '10%', y = '20%' }) {
  return (
    <motion.div
      className="absolute w-1.5 h-1.5 rounded-full bg-neon-cyan shadow-glow-cyan"
      style={{ left: x, top: y }}
      initial={{ opacity: 0, scale: 0 }}
      animate={{
        opacity: [0.3, 0.8, 0.3],
        scale: [1, 1.2, 1],
      }}
      transition={{
        duration: 3,
        delay,
        repeat: Infinity,
        repeatType: 'reverse',
      }}
    />
  )
}

/** Mission-style one-liner: narrative hook, not product value prop */
function MissionBrief() {
  return (
    <motion.p
      className="font-body text-white/60 text-sm md:text-base tracking-widest uppercase max-w-md text-center mx-auto"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 0.8, y: 0 }}
      transition={{ delay: 2.2, duration: 0.8 }}
    >
      The city runs on choices. Yours are already being counted.
    </motion.p>
  )
}

/** Entry: redirect to login. City access is restricted to authenticated users. */
function LandingCTAs() {
  return (
    <motion.div
      className="relative z-20 mt-10 flex flex-col items-center justify-center gap-6 w-full max-w-lg mx-auto px-4"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.8, duration: 0.6 }}
    >
      <Link to="/login" className="block w-full sm:w-auto sm:min-w-[260px]">
        <motion.span
          className="relative block w-full px-8 py-4 font-display-vice text-xl tracking-[0.2em] uppercase text-void bg-vice-teal border-2 border-vice-teal rounded-sm shadow-[0_0_30px_rgba(0,229,255,0.6)] hover:shadow-[0_0_50px_rgba(0,229,255,0.8)] transition-all text-center"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.98 }}
        >
          <span className="block">Enter the city</span>
          <span className="block font-body text-[11px] tracking-wider mt-1.5 text-void/90">Login or register · Citizens & influencers</span>
        </motion.span>
      </Link>
    </motion.div>
  )
}

export default function Landing() {
  return (
    <main className="relative min-h-screen bg-void overflow-hidden scanline">
      {/* ─── Layer 1: Living grid — infrastructure implied, never stated ─── */}
      <motion.div
        className="absolute inset-0 bg-grid-pattern bg-grid opacity-40 animate-grid-drift"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.4 }}
        transition={{ duration: 2 }}
      />

      {/* ─── Layer 2: Vice City sunset gradient ─── */}
      <div
        className="absolute inset-0 bg-vice-sunset bg-vice-radial opacity-90"
        aria-hidden
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-vice-sunset/20 via-transparent to-bleed/30"
        aria-hidden
      />

      {/* ─── Layer 3: Surveillance micro-animations ─── */}
      <TrackingDot delay={0} x="12%" y="18%" />
      <TrackingDot delay={1.2} x="88%" y="22%" />
      <TrackingDot delay={0.7} x="85%" y="78%" />
      <TrackingDot delay={1.8} x="15%" y="82%" />

      <HUDFrame />

      {/* ─── Hero content ─────────────────────────────────────────────────── */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 pt-20 pb-32">
        {/* Title block: GTA-style branding */}
        <motion.div
          className="text-center mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 1 }}
        >
          <p className="font-display-vice text-vice-sunset text-sm md:text-base tracking-[0.3em] uppercase mb-2">
            Welcome to
          </p>
          <h1 className="font-display-vice text-4xl md:text-6xl lg:text-7xl font-normal tracking-widest text-white drop-shadow-[0_0_20px_rgba(255,0,212,0.3)]">
            SAN VICEROY
          </h1>
          <p className="font-body text-neon-cyan/90 text-sm mt-1 tracking-widest">
            NPCs With Free Will
          </p>
        </motion.div>

        {/* Glitch headline — core reframe: identity as mission ─── */}
        <motion.h2
          className="glitch-text font-display text-2xl md:text-4xl lg:text-5xl font-semibold text-white text-center leading-tight max-w-2xl mb-4"
          data-text="You are not a user. You are a citizen."
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.9 }}
        >
          You are not a user. You are a citizen.
        </motion.h2>

        <MissionBrief />

        {/* Two logins: Citizen (accept & do missions, earn reputation) | Influencer (post missions & warnings) */}
        <LandingCTAs />

        {/* Floating panel: mission brief style — reinforces narrative ─── */}
        <motion.aside
          className="absolute bottom-12 left-1/2 -translate-x-1/2 w-[90%] max-w-md rounded border border-border bg-charcoal/80 backdrop-blur-sm px-6 py-4 shadow-hud"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 3.2, duration: 0.7 }}
        >
          <p className="font-body text-sm text-white/70 text-center italic">
            No alerts. No warnings. Only missions — and the consequences of what you choose.
          </p>
          <p className="font-body text-center mt-3">
            <Link to="/brief" className="text-neon-cyan/80 hover:text-neon-cyan text-xs uppercase tracking-wider transition-colors">
              Mission Brief (judges)
            </Link>
          </p>
        </motion.aside>
      </div>
    </main>
  )
}
