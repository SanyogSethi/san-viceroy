import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useCityState } from '../state/cityState'

// GTA-style phone notification: bottom-right expandable bubble, dark theme, neon glow.
// Badge shows unread count. Single-city — city-wide influencer warnings only.
export default function WarningBubble() {
  const { warnings, warningCount, dismissWarning, markAllWarningsRead } = useCityState()
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      <AnimatePresence>
        {expanded && (
          <motion.div
            className="mb-3 w-[min(92vw,22rem)] rounded-2xl border border-neon-amber/40 bg-charcoal/95 backdrop-blur-xl overflow-hidden shadow-[0_0_0_1px_rgba(255,184,0,0.15),0_0_30px_rgba(255,184,0,0.12),inset_0_0_60px_rgba(0,0,0,0.3)]"
            initial={{ opacity: 0, y: 24, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.92 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300 }}
            style={{ transformOrigin: 'bottom right' }}
          >
            {/* Phone-style header */}
            <div className="p-3.5 border-b border-neon-amber/20 flex items-center justify-between bg-void/60">
              <span className="font-display text-neon-amber text-sm tracking-[0.2em] drop-shadow-[0_0_8px_rgba(255,184,0,0.4)]">
                ALERTS
              </span>
              {warningCount > 0 && (
                <button
                  type="button"
                  onClick={markAllWarningsRead}
                  className="font-body text-white/50 hover:text-neon-cyan text-[10px] uppercase tracking-wider transition-colors"
                >
                  Mark all read
                </button>
              )}
            </div>
            <div className="max-h-64 overflow-y-auto scrollbar-thin">
              {warnings.length === 0 ? (
                <p className="p-4 font-body text-white/50 text-sm">No warnings.</p>
              ) : (
                warnings.map((w) => (
                  <motion.div
                    key={w.id}
                    layout
                    className={`p-3.5 border-b border-border/50 last:border-0 ${w.unread ? 'bg-neon-amber/5' : ''}`}
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <p className="font-display text-white text-xs tracking-wide">{w.title}</p>
                    <p className="font-body text-white/70 text-xs mt-1 leading-relaxed">{w.body}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="font-body text-white/40 text-[10px] uppercase tracking-wider">
                        {w.from} · {w.timestamp}
                      </span>
                      {w.unread && (
                        <button
                          type="button"
                          onClick={() => dismissWarning(w.id)}
                          className="font-body text-neon-cyan/80 hover:text-neon-cyan text-[10px] uppercase tracking-wider transition-colors"
                        >
                          Dismiss
                        </button>
                      )}
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="relative rounded-2xl w-14 h-14 border border-neon-amber/50 bg-charcoal/95 backdrop-blur-md flex items-center justify-center text-neon-amber shadow-[0_0_0_1px_rgba(255,184,0,0.2),0_0_20px_rgba(255,184,0,0.15)] hover:shadow-[0_0_0_1px_rgba(255,184,0,0.35),0_0_28px_rgba(255,184,0,0.25)] hover:border-neon-amber/70 transition-all duration-300"
        aria-label={expanded ? 'Close warnings' : 'Open warnings'}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: 'spring', damping: 20, stiffness: 400 }}
      >
        <span className="text-xl drop-shadow-[0_0_6px_rgba(255,184,0,0.5)]" aria-hidden>⚠</span>
        {warningCount > 0 && (
          <motion.span
            className="absolute -top-1 -right-1 min-w-[1.25rem] h-5 px-1 rounded-full bg-neon-red border border-charcoal flex items-center justify-center font-display text-white text-xs shadow-[0_0_10px_rgba(255,51,102,0.5)]"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', damping: 18, stiffness: 400 }}
          >
            {warningCount > 99 ? '99+' : warningCount}
          </motion.span>
        )}
      </motion.button>
    </div>
  )
}
