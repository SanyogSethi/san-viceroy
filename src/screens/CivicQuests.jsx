import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useCityState, SCENARIOS } from '../state/cityState'

// ─── DESIGN INTENT ─────────────────────────────────────────────────────────
// Missions replace alerts. Choices feel different, but every path nudges the
// city toward stability via incentives, access, and narrative leverage.
// Completing a mission shifts district mood + respect profile (no numbers).
// Scenario (crisis/election/protest) + respect-gated access = chaos readiness + reputation-based access.
// ───────────────────────────────────────────────────────────────────────────

function urgencyTag(urgency) {
  if (urgency === 'now') return { label: 'Urgent mission', className: 'bg-neon-red/20 text-neon-red' }
  if (urgency === 'night') return { label: 'Tonight', className: 'bg-neon-amber/20 text-neon-amber' }
  return { label: 'Low visibility', className: 'bg-neon-cyan/15 text-neon-cyan' }
}

function scenarioFlavor(scenario) {
  if (scenario === 'crisis') return { prefix: '[Crisis] ', hint: 'Supply shock, emergency protocol.' }
  if (scenario === 'election') return { prefix: '[Election] ', hint: 'Civic engagement, voting behavior.' }
  if (scenario === 'protest') return { prefix: '[Protest] ', hint: 'Civil unrest, mobilization.' }
  return { prefix: '', hint: '' }
}

function buildMissions(zones, respectLevel, cityScenario = 'default') {
  const flavor = scenarioFlavor(cityScenario)
  // Respect gates *flavor* and access (minRespect). Reputation-based access control.
  const seeds = zones.map((z) => {
    if (z.mood === 'panic') {
      return {
        id: `m_${z.id}_quietline`,
        zoneId: z.id,
        urgency: 'now',
        minRespect: undefined,
        title: flavor.prefix + 'Quiet the line without forcing it',
        context:
          "A queue formed. It's feeding itself. If the line turns into a story, the district turns into a script.",
        choices: [
          {
            label: 'Seed a "limited drop" rumor — then redirect it',
            outcome: {
              narrativeSignal:
                'The line moved where you wanted. Nobody felt ordered. They felt early.',
              newMood: 'attention_storm',
              respectDelta: 1,
            },
          },
          {
            label: 'Offer a "shortcut" through a trusted face',
            outcome: {
              narrativeSignal:
                'A few key citizens stopped escalating. The rest followed the calm like it was their idea.',
              newMood: 'cooperation',
              respectDelta: 1,
            },
          },
          {
            label: 'Turn waiting into a ritual (music, schedule, rhythm)',
            outcome: {
              narrativeSignal:
                'The line stopped being a threat and started being a routine. Routine is control with better PR.',
              newMood: 'cooperation',
              respectDelta: 1,
            },
          },
        ],
      }
    }

    if (z.mood === 'attention_storm') {
      return {
        id: `m_${z.id}_signal`,
        zoneId: z.id,
        urgency: 'night',
        minRespect: undefined,
        title: flavor.prefix + 'Hijack the narrative signal (ethically)',
        context:
          'The district is vibrating. Nobody is listening — everyone is broadcasting. Your job is to make "helpful" louder than "harmful."',
        choices: [
          {
            label: 'Boost a meme that rewards coordination',
            outcome: {
              narrativeSignal:
                'The feed turned coordination into status. People chased respect, not chaos.',
              newMood: 'cooperation',
              respectDelta: 1,
            },
          },
          {
            label: 'Leak a "behind-the-scenes" story that cools the temperature',
            outcome: {
              narrativeSignal:
                'The district still talked — but slower. Slower talk means fewer cascades.',
              newMood: 'attention_storm',
              respectDelta: 1,
            },
          },
          {
            label: 'Create access: invite-only guidance, not public preaching',
            outcome: {
              narrativeSignal:
                "People didn't feel corrected. They felt selected. Selection is a gentle lever.",
              newMood: 'cooperation',
              respectDelta: 1,
            },
          },
        ],
      }
    }

    // cooperation — respect-gated: reputation-based access control
    return {
      id: `m_${z.id}_privilege`,
      zoneId: z.id,
      urgency: 'low',
      minRespect: 2,
      title: flavor.prefix + 'Reward the behavior you want to see',
      context:
        (flavor.hint ? flavor.hint + ' ' : '') + 'The district is already coordinating. This is where you lock it in: incentives, access, and a story people want to repeat.',
      choices: [
        {
          label: 'Grant early access to the next mission chain',
          outcome: {
            narrativeSignal:
              'Coordination became a privilege. Privilege spreads faster than sermons.',
            newMood: 'cooperation',
            respectDelta: 1,
          },
        },
        {
          label: 'Crown a local legend (publicly, lightly, plausibly)',
          outcome: {
            narrativeSignal:
              'A new role appeared: "the one who keeps things steady." People copied the role.',
            newMood: 'cooperation',
            respectDelta: respectLevel >= 2 ? 1 : 0,
          },
        },
        {
          label: 'Make coordination look dangerous (in a cool way)',
          outcome: {
            narrativeSignal:
              "They didn't feel managed. They felt like insiders. Insider energy is sticky.",
            newMood: 'attention_storm',
            respectDelta: 1,
          },
        },
      ],
    }
  })

  // Keep it tight: 6 missions max, one per zone.
  return seeds.slice(0, 6)
}

const RESPECT_TITLES_FOR_LEVEL = ['Ghost Asset', 'Known Variable', 'Neighborhood Myth', 'Kingmaker', 'Viceroy Adjacent']

function MissionCard({ mission, zoneName, onChoose, respectLevel, respect }) {
  const tag = urgencyTag(mission.urgency)
  const locked = mission.minRespect != null && respectLevel < mission.minRespect
  const unlockTitle = mission.minRespect != null ? RESPECT_TITLES_FOR_LEVEL[mission.minRespect] : null

  return (
    <motion.div
      className={`rounded-lg border backdrop-blur-sm shadow-hud overflow-hidden ${locked ? 'border-neon-amber/30 bg-midnight/50 opacity-90' : 'border-border bg-midnight/70'}`}
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.25 }}
    >
      <div className="p-5 border-b border-border/60">
        <div className="flex items-start justify-between gap-4">
          <div>
            {locked && (
              <span className="inline-block px-2 py-0.5 rounded text-[10px] font-body uppercase tracking-wider bg-neon-amber/20 text-neon-amber mb-2">
                Unlock at: {unlockTitle}
              </span>
            )}
            <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-body uppercase tracking-wider ${tag.className}`}>
              {tag.label}
            </span>
            <h3 className="mt-3 font-display text-white text-base md:text-lg tracking-wide">
              {mission.title}
            </h3>
            <p className="mt-1 font-body text-white/45 text-[11px] uppercase tracking-[0.2em]">
              District: {zoneName}
            </p>
          </div>
          {!locked && <div className="w-2 h-2 rounded-full bg-neon-cyan/70 shadow-glow-cyan animate-pulse" aria-hidden />}
        </div>

        <p className="mt-4 font-body text-white/80 text-sm leading-relaxed">
          {mission.context}
        </p>
      </div>

      <div className="p-5 grid gap-3">
        {locked ? (
          <p className="font-body text-white/50 text-xs uppercase tracking-wider">
            Raise your respect to unlock this mission. Reputation-based access.
          </p>
        ) : (
          mission.choices.map((c, idx) => (
            <motion.button
              key={idx}
              type="button"
              onClick={() => onChoose(c.outcome)}
              className="text-left rounded border border-border/70 bg-charcoal/60 hover:bg-charcoal/85 transition-colors px-4 py-3"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
            >
              <p className="font-body text-white/90 text-sm">{c.label}</p>
              <p className="font-body text-white/40 text-[11px] uppercase tracking-wider mt-1">
                Accept outcome
              </p>
            </motion.button>
          ))
        )}
      </div>
    </motion.div>
  )
}

export default function CivicQuests() {
  const { zones, respectLevel, respect, applyOutcome, cityScenario, setScenario } = useCityState()
  const [selectedZoneId, setSelectedZoneId] = useState('all')
  const [lastSignal, setLastSignal] = useState(null)

  const missions = useMemo(() => buildMissions(zones, respectLevel, cityScenario), [zones, respectLevel, cityScenario])

  const visibleMissions = missions.filter((m) => (selectedZoneId === 'all' ? true : m.zoneId === selectedZoneId))

  const zoneName = (id) => zones.find((z) => z.id === id)?.name ?? 'Unknown'

  return (
    <main className="relative min-h-screen bg-void overflow-hidden">
      <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-15" />
      <div className="absolute inset-0 bg-gradient-to-b from-bleed/25 via-transparent to-haze/25 pointer-events-none" />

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
            MISSION TERMINAL
          </h1>
          <p className="font-body text-white/40 text-[10px] uppercase tracking-[0.22em] mt-0.5">
            Incentives. Access. Narrative leverage.
          </p>
        </div>
        <div className="w-[120px] hidden md:block" />
      </header>

      {/* Layout */} 
      <div className="relative z-10 max-w-6xl mx-auto px-4 md:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: scenario + district filter */} 
        <aside className="lg:col-span-3 space-y-4">
          <div className="rounded-lg border border-border bg-midnight/60 shadow-hud p-4">
            <p className="font-body text-white/40 text-[11px] uppercase tracking-[0.25em] mb-3">
              City scenario
            </p>
            <p className="font-body text-white/50 text-[10px] uppercase tracking-wider mb-2">Readiness for chaos — adapt mission set</p>
            <div className="grid gap-2">
              {SCENARIOS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setScenario(s.id)}
                  className={`text-left rounded border px-3 py-2 font-body text-sm transition-colors ${
                    cityScenario === s.id ? 'border-neon-green/40 bg-neon-green/10 text-white' : 'border-border/70 bg-charcoal/40 text-white/70 hover:text-white'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-lg border border-border bg-midnight/60 shadow-hud p-4">
            <p className="font-body text-white/40 text-[11px] uppercase tracking-[0.25em] mb-3">
              District channel
            </p>
            <div className="grid gap-2">
              <button
                type="button"
                className={`text-left rounded border px-3 py-2 font-body text-sm transition-colors ${
                  selectedZoneId === 'all'
                    ? 'border-neon-cyan/40 bg-neon-cyan/10 text-white'
                    : 'border-border/70 bg-charcoal/40 text-white/70 hover:text-white'
                }`}
                onClick={() => setSelectedZoneId('all')}
              >
                All districts
              </button>
              {zones.map((z) => (
                <button
                  key={z.id}
                  type="button"
                  className={`text-left rounded border px-3 py-2 font-body text-sm transition-colors ${
                    selectedZoneId === z.id
                      ? 'border-neon-amber/40 bg-neon-amber/10 text-white'
                      : 'border-border/70 bg-charcoal/40 text-white/70 hover:text-white'
                  }`}
                  onClick={() => setSelectedZoneId(z.id)}
                >
                  {z.name}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Center: missions — citizens and influencers can accept and complete */}
        <section className="lg:col-span-6">
          <p className="font-body text-white/40 text-xs uppercase tracking-wider mb-4">
            Complete missions to raise your reputation. At max you become an Influencer. Citizens and Influencers can both accept and complete missions.
          </p>
          <div className="grid gap-4">
            <AnimatePresence>
              {visibleMissions.map((m) => (
                <MissionCard
                  key={m.id}
                  mission={m}
                  zoneName={zoneName(m.zoneId)}
                  respectLevel={respectLevel}
                  respect={respect}
                  onChoose={(outcome) => {
                    applyOutcome({ zoneId: m.zoneId, newMood: outcome.newMood, respectDelta: outcome.respectDelta })
                    setLastSignal({ zoneId: m.zoneId, text: outcome.narrativeSignal })
                  }}
                />
              ))}
            </AnimatePresence>
          </div>
        </section>

        {/* Right: respect profile */} 
        <aside className="lg:col-span-3">
          <div className={`rounded-lg border border-border bg-midnight/60 shadow-hud p-4 relative overflow-hidden`}>
            <p className="font-body text-white/40 text-[11px] uppercase tracking-[0.25em] mb-3">
              Respect score
            </p>
            <div className={`rounded-lg bg-charcoal/60 p-4 ring-inset ${respect.auraClass}`}>
              <p className="font-display text-white tracking-wide">{respect.title}</p>
              <p className="font-body text-white/55 text-sm mt-2">{respect.status}</p>
              <p className="font-body text-white/35 text-[11px] uppercase tracking-wider mt-3">
                Influence aura: active
              </p>
            </div>
            <div className="absolute -right-10 -bottom-10 w-28 h-28 rounded-full bg-neon-cyan/10 blur-2xl" aria-hidden />
          </div>
        </aside>
      </div>

      {/* Narrative signal overlay */} 
      <AnimatePresence>
        {lastSignal && (
          <motion.div
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 w-[92%] max-w-2xl rounded border border-border bg-charcoal/95 backdrop-blur-md shadow-hud px-5 py-4"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ type: 'spring', damping: 22 }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-body text-white/40 text-[11px] uppercase tracking-[0.25em]">
                  Narrative signal — {zoneName(lastSignal.zoneId)}
                </p>
                <p className="font-body text-white/85 text-sm mt-2">{lastSignal.text}</p>
              </div>
              <button
                type="button"
                onClick={() => setLastSignal(null)}
                className="font-body text-white/40 hover:text-white text-sm uppercase tracking-wider transition-colors"
              >
                Dismiss
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}

