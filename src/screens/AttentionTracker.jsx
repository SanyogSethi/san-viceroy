import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useCityState } from '../state/cityState'

// ─── DESIGN INTENT ─────────────────────────────────────────────────────────
// Visualize emotional intensity and attention storms — psychology, not truth
// policing. No "fake news" language. Show where attention is concentrated,
// where stories are cascading, where the city is vibrating. This is about
// understanding behavior, not correcting facts.
// ───────────────────────────────────────────────────────────────────────────

function calculateIntensity(mood) {
  // Map moods to intensity values (0-100 scale, but never show numbers)
  if (mood === 'panic') return 85
  if (mood === 'attention_storm') return 75
  if (mood === 'cooperation') return 40
  return 50
}

function getIntensityLabel(intensity) {
  if (intensity >= 80) return { label: 'Critical intensity', color: 'neon-red' }
  if (intensity >= 60) return { label: 'High intensity', color: 'neon-amber' }
  if (intensity >= 40) return { label: 'Moderate intensity', color: 'neon-cyan' }
  return { label: 'Low intensity', color: 'neon-green' }
}

function IntensityBar({ intensity, zoneName, index }) {
  const label = getIntensityLabel(intensity)
  const widthPercent = intensity

  const gradientClass = {
    'neon-red': 'bg-gradient-to-r from-neon-red/30 to-neon-red/60',
    'neon-amber': 'bg-gradient-to-r from-neon-amber/30 to-neon-amber/60',
    'neon-cyan': 'bg-gradient-to-r from-neon-cyan/30 to-neon-cyan/60',
    'neon-green': 'bg-gradient-to-r from-neon-green/30 to-neon-green/60',
  }[label.color] || 'bg-gradient-to-r from-neon-cyan/30 to-neon-cyan/60'

  const textColorClass = {
    'neon-red': 'text-neon-red',
    'neon-amber': 'text-neon-amber',
    'neon-cyan': 'text-neon-cyan',
    'neon-green': 'text-neon-green',
  }[label.color] || 'text-neon-cyan'

  return (
    <motion.div
      className="mb-6"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
    >
      <div className="flex items-center justify-between mb-2">
        <p className="font-display text-white text-sm md:text-base tracking-wide">
          {zoneName}
        </p>
        <span className={`font-body ${textColorClass} text-[10px] uppercase tracking-[0.25em]`}>
          {label.label}
        </span>
      </div>
      <div className="relative h-8 rounded border border-border bg-charcoal/60 overflow-hidden">
        <motion.div
          className={`absolute inset-y-0 left-0 ${gradientClass}`}
          initial={{ width: 0 }}
          animate={{ width: `${widthPercent}%` }}
          transition={{ delay: index * 0.1 + 0.2, duration: 0.6, ease: 'easeOut' }}
        />
        <div className="absolute inset-0 flex items-center justify-center font-body text-white/80 text-xs font-medium">
          {intensity >= 70 && (
            <motion.span
              className="text-[10px] uppercase tracking-wider"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              Attention storm active
            </motion.span>
          )}
        </div>
      </div>
    </motion.div>
  )
}

function HeatMap({ zones }) {
  const gridSize = 12
  const cells = Array.from({ length: gridSize * gridSize }, (_, i) => {
    const row = Math.floor(i / gridSize)
    const col = i % gridSize
    // Map zones to grid positions (rough distribution)
    const zoneIndex = Math.floor((row + col) / 2) % zones.length
    const zone = zones[zoneIndex]
    const intensity = calculateIntensity(zone.mood)
    return { zone, intensity, row, col }
  })

  const getBgClass = (color) => {
    const map = {
      'neon-red': 'bg-neon-red/40',
      'neon-amber': 'bg-neon-amber/40',
      'neon-cyan': 'bg-neon-cyan/40',
      'neon-green': 'bg-neon-green/40',
    }
    return map[color] || 'bg-neon-cyan/40'
  }

  return (
    <div className="grid grid-cols-12 gap-1 p-4 rounded-lg border border-border bg-midnight/60">
      {cells.map((cell, i) => {
        const label = getIntensityLabel(cell.intensity)
        const opacity = cell.intensity / 100
        return (
          <motion.div
            key={i}
            className={`aspect-square rounded border border-border/30 ${getBgClass(label.color)}`}
            style={{ opacity: Math.max(0.2, opacity) }}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: i * 0.01, duration: 0.1 }}
            whileHover={{ scale: 1.2, zIndex: 10 }}
          />
        )
      })}
    </div>
  )
}

function Waveform({ intensity }) {
  const bars = Array.from({ length: 20 }, (_, i) => {
    const height = Math.random() * intensity + 20
    return { height, delay: i * 0.05 }
  })

  return (
    <div className="flex items-end justify-center gap-1 h-24">
      {bars.map((bar, i) => (
        <motion.div
          key={i}
          className="w-2 bg-neon-cyan/60 rounded-t"
          initial={{ height: 0 }}
          animate={{ height: `${bar.height}%` }}
          transition={{
            delay: bar.delay,
            duration: 0.3,
            repeat: Infinity,
            repeatType: 'reverse',
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  )
}

export default function AttentionTracker() {
  const { zones, attentionStorm, cooperation, cityTrust } = useCityState()

  const intensities = useMemo(
    () => zones.map((z) => ({ zone: z, intensity: calculateIntensity(z.mood) })),
    [zones]
  )

  const avgIntensity = useMemo(
    () => Math.round(intensities.reduce((sum, i) => sum + i.intensity, 0) / intensities.length),
    [intensities]
  )

  const criticalZones = useMemo(
    () => intensities.filter((i) => i.intensity >= 70).map((i) => i.zone),
    [intensities]
  )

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
            ATTENTION TRACKER
          </h1>
          <p className="font-body text-white/40 text-[10px] uppercase tracking-[0.22em] mt-0.5">
            Emotional intensity. Psychology. Not policing.
          </p>
        </div>
        <div className="w-[120px] hidden md:block" />
      </header>

      {/* Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 md:px-8 py-6">
        {/* Overview cards — feedback loop: warnings → attentionStorm; missions → cooperation */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <motion.div
            className="rounded-lg border border-neon-amber/30 bg-midnight/70 backdrop-blur-sm shadow-hud p-5"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <p className="font-body text-white/40 text-[10px] uppercase tracking-[0.25em] mb-2">
              Attention storm level
            </p>
            <div className="flex items-baseline gap-2">
              <p className="font-display text-neon-amber text-3xl">{attentionStorm}</p>
              <p className="font-body text-white/50 text-xs uppercase tracking-wider">city-wide</p>
            </div>
            <p className="font-body text-white/60 text-xs mt-2">
              Warnings push this up. Drives panic.
            </p>
          </motion.div>

          <motion.div
            className="rounded-lg border border-neon-green/30 bg-midnight/70 backdrop-blur-sm shadow-hud p-5"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <p className="font-body text-white/40 text-[10px] uppercase tracking-[0.25em] mb-2">
              Cooperation level
            </p>
            <div className="flex items-baseline gap-2">
              <p className="font-display text-neon-green text-3xl">{cooperation}</p>
              <p className="font-body text-white/50 text-xs uppercase tracking-wider">city-wide</p>
            </div>
            <p className="font-body text-white/60 text-xs mt-2">
              Missions push this up.
            </p>
          </motion.div>

          <motion.div
            className="rounded-lg border border-neon-magenta/25 bg-midnight/70 backdrop-blur-sm shadow-hud p-5"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
          >
            <p className="font-body text-white/40 text-[10px] uppercase tracking-[0.25em] mb-2">
              City trust
            </p>
            <div className="flex items-baseline gap-2">
              <p className="font-display text-neon-magenta text-3xl">{cityTrust ?? 60}</p>
              <p className="font-body text-white/50 text-xs uppercase tracking-wider">city-wide</p>
            </div>
            <p className="font-body text-white/60 text-xs mt-2">
              Fake crisis drops this.
            </p>
          </motion.div>

          <motion.div
            className="rounded-lg border border-border bg-midnight/70 backdrop-blur-sm shadow-hud p-5"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <p className="font-body text-white/40 text-[10px] uppercase tracking-[0.25em] mb-2">
              District intensity
            </p>
            <div className="flex items-baseline gap-2">
              <p className="font-display text-neon-cyan text-3xl">{avgIntensity}</p>
              <p className="font-body text-white/50 text-xs uppercase tracking-wider">baseline</p>
            </div>
            <p className="font-body text-white/60 text-xs mt-2">
              {avgIntensity >= 70 ? 'Storms detected' : avgIntensity >= 50 ? 'Moderate' : 'Stable'}
            </p>
          </motion.div>

          <motion.div
            className="rounded-lg border border-border bg-midnight/70 backdrop-blur-sm shadow-hud p-5"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <p className="font-body text-white/40 text-[10px] uppercase tracking-[0.25em] mb-2">
              Signal analysis
            </p>
            <Waveform intensity={avgIntensity} />
          </motion.div>
        </div>

        {/* Heat map */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <p className="font-body text-white/40 text-xs uppercase tracking-wider mb-4">
            District intensity heat map — darker = higher emotional concentration
          </p>
          <HeatMap zones={zones} />
        </motion.div>

        {/* Intensity bars per district */}
        <div className="mb-6">
          <p className="font-body text-white/40 text-xs uppercase tracking-wider mb-4">
            Per-district intensity breakdown
          </p>
          <div className="rounded-lg border border-border bg-midnight/60 backdrop-blur-sm shadow-hud p-6">
            {intensities.map((item, i) => (
              <IntensityBar
                key={item.zone.id}
                intensity={item.intensity}
                zoneName={item.zone.name}
                index={i}
              />
            ))}
          </div>
        </div>

        {/* Active storms detail */}
        {criticalZones.length > 0 && (
          <motion.div
            className="rounded-lg border border-neon-amber/40 bg-neon-amber/10 backdrop-blur-sm shadow-hud p-6"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <p className="font-display text-neon-amber text-base tracking-wide mb-3">
              Active attention storms
            </p>
            <p className="font-body text-white/80 text-sm mb-4">
              These districts are experiencing high emotional intensity. Stories are cascading.
              Attention is concentrated. This is psychology, not truth — understanding behavior
              patterns, not correcting facts.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {criticalZones.map((zone) => (
                <div
                  key={zone.id}
                  className="rounded border border-neon-amber/30 bg-charcoal/40 p-3"
                >
                  <p className="font-display text-white text-sm">{zone.name}</p>
                  <p className="font-body text-white/60 text-xs mt-1">{zone.teaser}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Bottom note */}
        <div className="mt-8 pt-6 border-t border-border/50">
          <p className="font-body text-white/30 text-[10px] uppercase tracking-[0.25em] text-center">
            This tracker visualizes emotional intensity and attention concentration. It does not
            label information as true or false — it maps psychology.
          </p>
        </div>
      </div>
    </main>
  )
}
