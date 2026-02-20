import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useCityState } from '../state/cityState'

const CITY_ROUTES = ['/city', '/missions', '/feed', '/attention', '/ethics']

export default function PromotionModal() {
  const location = useLocation()
  const { justPromoted, clearJustPromoted, playerRole } = useCityState()
  const isCityRoute = CITY_ROUTES.includes(location.pathname)
  const show = isCityRoute && justPromoted && playerRole === 'influencer'
  const [phase, setPhase] = useState('animation') // 'animation' | 'modal'

  useEffect(() => {
    if (!show) {
      setPhase('animation')
      return
    }
    const t = setTimeout(() => setPhase('modal'), 2500)
    return () => clearTimeout(t)
  }, [show])

  if (!show) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] pointer-events-auto">
        {/* Phase 1: GTA-style RESPECT UNLOCKED full-screen animation */}
        <AnimatePresence mode="wait">
          {phase === 'animation' && (
            <motion.div
              className="absolute inset-0 flex items-center justify-center bg-void/95"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
            >
              <motion.div
                className="absolute inset-0 bg-neon-green/10"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.4, 0.2] }}
                transition={{ duration: 2, times: [0, 0.3, 1] }}
              />
              <motion.p
                className="relative font-display text-4xl md:text-6xl tracking-[0.35em] text-neon-green text-center px-4"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{
                  scale: [0.5, 1.15, 1],
                  opacity: [0, 1, 1],
                }}
                transition={{ duration: 1.2, times: [0, 0.5, 1] }}
                style={{ textShadow: '0 0 40px rgba(0,255,136,0.8), 0 0 80px rgba(0,255,136,0.4)' }}
              >
                RESPECT UNLOCKED
              </motion.p>
              <motion.p
                className="absolute bottom-[25%] left-0 right-0 font-body text-neon-cyan/90 text-sm uppercase tracking-[0.4em] text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1, duration: 0.5 }}
              >
                Influencer access granted
              </motion.p>
            </motion.div>
          )}

          {phase === 'modal' && (
            <>
              <motion.div
                className="absolute inset-0 bg-void/90 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={clearJustPromoted}
                aria-hidden
              />
              <motion.div
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[101] w-[90%] max-w-md rounded-2xl border border-neon-green/50 bg-charcoal/98 backdrop-blur-xl shadow-[0_0_40px_rgba(0,255,136,0.2)] p-6 text-center"
                initial={{ opacity: 0, scale: 0.9, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: -10 }}
                transition={{ type: 'spring', damping: 25 }}
                onClick={(e) => e.stopPropagation()}
              >
                <p className="font-display text-neon-green text-xl tracking-wide mb-2">Promoted to Influencer</p>
                <p className="font-body text-white/80 text-sm mb-4">
                  Your reputation reached the threshold. You can now post missions and warnings from the Narrative Feed and shape the city.
                </p>
                <button
                  type="button"
                  onClick={clearJustPromoted}
                  className="px-5 py-2.5 rounded border border-neon-cyan/50 bg-neon-cyan/10 font-body text-neon-cyan text-xs uppercase tracking-wider hover:bg-neon-cyan/20 transition-colors"
                >
                  Continue
                </button>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </AnimatePresence>
  )
}
