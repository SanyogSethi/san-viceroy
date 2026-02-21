import { useMemo, useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useCityState, SCENARIOS } from '../state/cityState'
import { useAuth } from '../context/AuthContext'
import { missionsApi } from '../api/client'
import { getReputationLevel } from '../utils/reputation'
import { redactText } from '../utils/censor'
import { buildMissions, urgencyTag, RESPECT_TITLES_FOR_LEVEL } from '../utils/zoneMissions'

// ─── DESIGN INTENT ─────────────────────────────────────────────────────────
// Single city (Vice City–style). No nearby-people — districts only. Influencers
// create two post types: Warnings and Missions, under separate tabs.
// ───────────────────────────────────────────────────────────────────────────

// Predefined city influencers (2–5). Users promoted to Influencer can post as one of these.
export const INFLUENCERS = [
  { id: 'river', name: 'River', handle: '@river_signal', color: 'neon-cyan', bgClass: 'bg-neon-cyan/20', textClass: 'text-neon-cyan' },
  { id: 'nexus', name: 'Nexus', handle: '@nexus_flow', color: 'neon-magenta', bgClass: 'bg-neon-magenta/20', textClass: 'text-neon-magenta' },
  { id: 'echo', name: 'Echo', handle: '@echo_chamber', color: 'neon-amber', bgClass: 'bg-neon-amber/20', textClass: 'text-neon-amber' },
  { id: 'void', name: 'Void', handle: '@void_whispers', color: 'neon-green', bgClass: 'bg-neon-green/20', textClass: 'text-neon-green' },
  { id: 'arc', name: 'Arc', handle: '@arc_pulse', color: 'neon-red', bgClass: 'bg-neon-red/20', textClass: 'text-neon-red' },
]

// Influencer-created warnings (same city-wide context as bubble)
function generateWarningPosts(zones, warningsFromState) {
  const posts = (warningsFromState || []).map((w) => ({
    id: `warn_${w.id}`,
    type: 'influencer_warning',
    influencerId: (w.from && INFLUENCERS.find((i) => i.name === w.from))?.id || (typeof w.from === 'string' && w.from.length ? w.from.toLowerCase().replace(/\s/g, '_') : 'river') || 'river',
    content: { title: w.title, body: w.body },
    timestamp: w.timestamp,
    from: w.from,
  }))
  if (posts.length === 0) {
    posts.push(
      {
        id: 'warn_1',
        type: 'influencer_warning',
        influencerId: 'river',
        content: { title: 'Supply run — Meridian', body: 'Queue forming at the north depot. Move early or wait it out.' },
        timestamp: '12m',
        from: 'River',
      },
      {
        id: 'warn_2',
        type: 'influencer_warning',
        influencerId: 'nexus',
        content: { title: 'Signal spike — The Towers', body: 'Attention storm building. If you\'re posting, keep it cool.' },
        timestamp: '45m',
        from: 'Nexus',
      }
    )
  }
  return posts
}

// Seed missions (when no influencer-created ones)
function seedMissionPosts(respectLevel) {
  const influencer = INFLUENCERS[respectLevel % INFLUENCERS.length]
  return [
    {
      id: 'im_1',
      type: 'influencer_mission',
      influencerId: influencer.id,
      content: {
        title: 'Quiet the line',
        body: 'The district is feeding its own story. Your move: seed a better one. No orders — just options.',
        cta: 'Accept mission',
      },
      timestamp: '30m',
      from: influencer.name,
    },
    {
      id: 'im_2',
      type: 'influencer_mission',
      influencerId: INFLUENCERS[(respectLevel + 1) % INFLUENCERS.length].id,
      content: {
        title: 'Hijack the signal',
        body: 'Make coordination louder than chaos. One meme, one roster, one rhythm. You choose the lever.',
        cta: 'Accept mission',
      },
      timestamp: '1h',
      from: INFLUENCERS[(respectLevel + 1) % INFLUENCERS.length].name,
    },
    {
      id: 'im_3',
      type: 'influencer_mission',
      influencerId: INFLUENCERS[(respectLevel + 2) % INFLUENCERS.length].id,
      content: {
        title: 'Reward the pattern',
        body: 'Someone already started coordinating. Your job: make that story spread. Privilege, not preaching.',
        cta: 'Accept mission',
      },
      timestamp: '2h',
      from: INFLUENCERS[(respectLevel + 2) % INFLUENCERS.length].name,
    },
  ]
}

// Merge state missions (influencer-created) with seed missions; include status & reportCount for report/dismiss flow
function missionPostsFromState(stateMissions, respectLevel) {
  const fromState = (stateMissions || []).filter((m) => m.status !== 'dismissed').map((m) => ({
    id: m.id,
    type: 'influencer_mission',
    influencerId: (m.from && INFLUENCERS.find((i) => i.name === m.from))?.id || (typeof m.from === 'string' && m.from.length ? m.from.toLowerCase().replace(/\s/g, '_') : 'river'),
    content: { title: m.title, body: m.body, cta: m.cta || 'Accept mission' },
    timestamp: m.timestamp || 'now',
    from: m.from,
    status: m.status || 'active',
    reportCount: m.reportCount || 0,
    isStateMission: true,
  }))
  const seed = seedMissionPosts(respectLevel).map((s) => ({ ...s, status: 'active', reportCount: 0, isStateMission: false }))
  return fromState.length ? fromState : seed
}

// Map API missions (from DB) to feed card shape; include location (city district)
function apiMissionsToFeedItems(apiMissions) {
  return (apiMissions || []).map((m) => {
    const inf = INFLUENCERS.find((i) => i.id === (m.influencerId || 'river')) ?? INFLUENCERS[0]
    return {
      id: m.id,
      type: 'influencer_mission',
      influencerId: m.influencerId || 'river',
      content: {
        title: m.title,
        body: m.description,
        cta: 'Accept mission',
        reputationReward: m.reputationReward,
      },
      timestamp: 'now',
      from: inf.name,
      status: m.status || 'active',
      reportCount: m.reportCount || 0,
      isStateMission: true,
      fromApi: true,
      location: m.location || '',
    }
  })
}

function InfluencerWarningCard({ item }) {
  const influencer = INFLUENCERS.find((i) => i.id === item.influencerId) ?? INFLUENCERS.find((i) => i.name === item.from) ?? INFLUENCERS[0]
  return (
    <motion.div
      className="rounded-lg border border-neon-amber/40 bg-midnight/70 backdrop-blur-sm shadow-hud overflow-hidden"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="p-4 border-b border-border/50 flex items-center gap-3">
        <div className={`w-10 h-10 rounded-full ${influencer.bgClass} flex items-center justify-center`}>
          <span className={`${influencer.textClass} font-display text-lg`}>{influencer.name[0]}</span>
        </div>
        <div>
          <p className="font-display text-white text-sm">{item.from || influencer.name}</p>
          <p className="font-body text-neon-amber/80 text-[10px] uppercase tracking-wider">Warning</p>
        </div>
      </div>
      <div className="p-4">
        <p className="font-display text-white text-sm tracking-wide mb-2">{item.content.title}</p>
        <p className="font-body text-white/80 text-sm leading-relaxed">{item.content.body}</p>
      </div>
      <div className="px-4 pb-3">
        <p className="font-body text-white/30 text-[10px] uppercase tracking-wider">{item.timestamp}</p>
      </div>
    </motion.div>
  )
}

function InfluencerMissionCard({ item, onAcceptMission, onReportMission, isCitizen }) {
  const influencer = INFLUENCERS.find((i) => i.id === item.influencerId) ?? INFLUENCERS[0]
  const status = item.status || 'active'
  const canAccept = typeof onAcceptMission === 'function' && status === 'active'
  const canReport = isCitizen && status === 'active' && (item.isStateMission || item.fromApi) && typeof onReportMission === 'function'
  return (
    <motion.div
      className={`rounded-lg border backdrop-blur-sm shadow-hud overflow-hidden ${status === 'completed' ? 'border-neon-green/30 bg-midnight/50' : 'border-border bg-midnight/70'}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="p-4 border-b border-border/50 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full ${influencer.bgClass} flex items-center justify-center`}>
            <span className={`${influencer.textClass} font-display text-lg`}>{influencer.name[0]}</span>
          </div>
          <div>
            <p className="font-display text-white text-sm">{influencer.name}</p>
            <p className={`${influencer.textClass} font-body text-[10px] uppercase tracking-wider`}>Mission</p>
          </div>
        </div>
        {status === 'completed' && (
          <span className="px-2 py-0.5 rounded text-[10px] font-body uppercase tracking-wider bg-neon-green/20 text-neon-green">Completed</span>
        )}
        {item.reportCount > 0 && status === 'active' && (
          <span className="font-body text-white/50 text-[10px] uppercase tracking-wider">Reports: {item.reportCount}</span>
        )}
      </div>
      <div className="p-4">
        <p className="font-display text-white text-sm tracking-wide mb-2">{item.content.title}</p>
        {item.location && (
          <p className="font-body text-white/55 text-[11px] uppercase tracking-[0.2em] mb-2">Location: {item.location}</p>
        )}
        <p className="font-body text-white/80 text-sm leading-relaxed mb-4">{item.content.body}</p>
        <div className="flex flex-wrap gap-2">
          {canAccept && (
            <button
              type="button"
              onClick={() => onAcceptMission(item.id)}
              className="px-4 py-2.5 rounded border-2 border-vice-teal bg-vice-teal/20 font-display-vice text-vice-teal text-sm tracking-wider hover:bg-vice-teal/30 transition-colors"
            >
              {item.content.cta}
            </button>
          )}
          {canReport && (
            <button
              type="button"
              onClick={() => onReportMission(item.id)}
              className="px-4 py-2.5 rounded border-2 border-neon-red/70 bg-neon-red/20 font-body text-neon-red text-xs uppercase tracking-wider hover:bg-neon-red/30 transition-colors"
              title="Report as fake. Valid reports reward reputation when mission is dismissed."
            >
              Report fake
            </button>
          )}
          {status === 'completed' && (
            <span className="inline-block px-4 py-2 rounded border border-border/50 font-body text-white/50 text-xs uppercase tracking-wider">
              Completed
            </span>
          )}
        </div>
      </div>
      <div className="px-4 pb-3">
        <p className="font-body text-white/30 text-[10px] uppercase tracking-wider">{item.timestamp}</p>
      </div>
    </motion.div>
  )
}

// Zone-based mission (from Mission Terminal merge): shows location and choices
function ZoneMissionCard({ mission, zoneName, onChoose, respectLevel }) {
  const tag = urgencyTag(mission.urgency)
  const locked = mission.minRespect != null && respectLevel < mission.minRespect
  const unlockTitle = mission.minRespect != null ? RESPECT_TITLES_FOR_LEVEL[mission.minRespect] : null

  return (
    <motion.div
      className={`rounded-lg border backdrop-blur-sm shadow-hud overflow-hidden ${locked ? 'border-neon-amber/30 bg-midnight/50 opacity-90' : 'border-border bg-midnight/70'}`}
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="p-4 border-b border-border/50 flex items-start justify-between gap-3">
        <div>
          <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-body uppercase tracking-wider ${tag.className}`}>
            {tag.label}
          </span>
          <h3 className="mt-2 font-display text-white text-sm tracking-wide">{mission.title}</h3>
          <p className="font-body text-white/55 text-[11px] uppercase tracking-[0.2em] mt-1">
            Location: {zoneName}
          </p>
        </div>
        {locked && (
          <span className="px-2 py-0.5 rounded text-[10px] font-body uppercase tracking-wider bg-neon-amber/20 text-neon-amber">
            Unlock: {unlockTitle}
          </span>
        )}
        {!locked && <div className="w-2 h-2 rounded-full bg-neon-cyan/70 shadow-glow-cyan animate-pulse" aria-hidden />}
      </div>
      <div className="p-4">
        <p className="font-body text-white/80 text-sm leading-relaxed mb-4">{mission.context}</p>
        {locked ? (
          <p className="font-body text-white/50 text-xs uppercase tracking-wider">
            Raise your respect to unlock this mission.
          </p>
        ) : (
          <div className="grid gap-2">
            {mission.choices.map((c, idx) => (
              <motion.button
                key={idx}
                type="button"
                onClick={() => onChoose(c.outcome)}
                className="text-left rounded border border-border/70 bg-charcoal/60 hover:bg-charcoal/85 transition-colors px-4 py-3"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
              >
                <p className="font-body text-white/90 text-sm">{c.label}</p>
                <p className="font-body text-white/40 text-[11px] uppercase tracking-wider mt-1">Accept outcome</p>
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  )
}

// Influencer-only: create Warning or Mission. Censorship applied before post.
function CreatePostSection({ tab, addWarning, addMission }) {
  const [createType, setCreateType] = useState('warning')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [cta, setCta] = useState('Accept mission')
  const [from, setFrom] = useState(INFLUENCERS[0].name)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    const timestamp = 'now'
    const safeTitle = redactText(title)
    const safeBody = redactText(body)
    if (createType === 'warning') {
      addWarning({ title: safeTitle, body: safeBody, from, timestamp })
    } else {
      addMission({ title: safeTitle, body: safeBody, cta, from, timestamp })
    }
    setTitle('')
    setBody('')
    setCta('Accept mission')
    setSubmitted(true)
    setTimeout(() => setSubmitted(false), 2000)
  }

  return (
    <motion.section
      className="mb-6 rounded-xl border border-neon-magenta/30 bg-midnight/80 backdrop-blur-sm overflow-hidden"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="p-3 border-b border-neon-amber/30 flex items-center gap-2 bg-neon-amber/5">
        <span className="font-display-vice text-neon-amber text-sm tracking-[0.2em]">ADD WARNING</span>
      </div>
      <form onSubmit={handleSubmit} className="p-4 space-y-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setCreateType('warning')}
            className={`px-3 py-2 rounded border font-body text-xs uppercase tracking-wider transition-colors ${
              createType === 'warning' ? 'border-neon-amber/50 bg-neon-amber/10 text-neon-amber' : 'border-border/70 bg-charcoal/40 text-white/60'
            }`}
          >
            Warning
          </button>
          <button
            type="button"
            onClick={() => setCreateType('mission')}
            className={`px-3 py-2 rounded border font-body text-xs uppercase tracking-wider transition-colors ${
              createType === 'mission' ? 'border-neon-cyan/50 bg-neon-cyan/10 text-neon-cyan' : 'border-border/70 bg-charcoal/40 text-white/60'
            }`}
          >
            Mission (city state)
          </button>
        </div>
        <div>
          <label className="block font-body text-white/60 text-[10px] uppercase tracking-wider mb-1">From (handle)</label>
          <select
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="w-full px-3 py-2 rounded border border-border bg-charcoal/80 text-white font-body text-sm focus:border-neon-cyan/50 focus:ring-1 focus:ring-neon-cyan/30 outline-none"
          >
            {INFLUENCERS.map((i) => (
              <option key={i.id} value={i.name}>{i.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-body text-white/60 text-[10px] uppercase tracking-wider mb-1">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={createType === 'warning' ? 'e.g. Supply run — Meridian' : 'e.g. Quiet the line'}
            className="w-full px-3 py-2 rounded border border-border bg-charcoal/80 text-white font-body text-sm placeholder-white/30 focus:border-neon-cyan/50 focus:ring-1 focus:ring-neon-cyan/30 outline-none"
            required
          />
        </div>
        <div>
          <label className="block font-body text-white/60 text-[10px] uppercase tracking-wider mb-1">Body</label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Narrative. No orders — just options."
            rows={3}
            className="w-full px-3 py-2 rounded border border-border bg-charcoal/80 text-white font-body text-sm placeholder-white/30 focus:border-neon-cyan/50 focus:ring-1 focus:ring-neon-cyan/30 outline-none resize-none"
            required
          />
        </div>
        {createType === 'mission' && (
          <div>
            <label className="block font-body text-white/60 text-[10px] uppercase tracking-wider mb-1">CTA button text</label>
            <input
              type="text"
              value={cta}
              onChange={(e) => setCta(e.target.value)}
              placeholder="Accept mission"
              className="w-full px-3 py-2 rounded border border-border bg-charcoal/80 text-white font-body text-sm placeholder-white/30 focus:border-neon-cyan/50 outline-none"
            />
          </div>
        )}
        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="px-4 py-2 rounded border border-neon-cyan/50 bg-neon-cyan/10 font-body text-neon-cyan text-xs uppercase tracking-wider hover:bg-neon-cyan/20 transition-colors"
          >
            {submitted ? 'Posted.' : `Post ${createType}`}
          </button>
          {submitted && (
            <span className="font-body text-neon-green/80 text-[10px] uppercase tracking-wider">
              {createType === 'warning' ? 'Attention storm +8' : 'Cooperation +5'}
            </span>
          )}
        </div>
      </form>
    </motion.section>
  )
}

const SCENARIO_OPTIONS = [
  { value: 'default', label: 'Default' },
  { value: 'crisis', label: 'Crisis' },
  { value: 'election', label: 'Election' },
  { value: 'protest', label: 'Protest' },
]

// Influencer-only: create mission via API (saved to DB, appears in feed instantly); includes city location
function CreateMissionForm({ onCreated, zones = [] }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [reputationReward, setReputationReward] = useState(1)
  const [scenario, setScenario] = useState('default')
  const [location, setLocation] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await missionsApi.create({ title, description, reputationReward, scenario, location: location || undefined })
      setTitle('')
      setDescription('')
      setReputationReward(1)
      setScenario('default')
      setLocation('')
      onCreated?.()
    } catch (err) {
      setError(err.message || 'Failed to create mission')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <motion.section
      className="mb-6 rounded-xl border-2 border-vice-teal/50 bg-midnight/90 backdrop-blur-sm overflow-hidden shadow-[0_0_20px_rgba(0,229,255,0.1)]"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="p-3 border-b border-vice-teal/30 flex items-center gap-2 bg-vice-teal/5">
        <span className="font-display-vice text-vice-teal text-sm tracking-[0.2em]">CREATE MISSION</span>
      </div>
      <form onSubmit={handleSubmit} className="p-4 space-y-4">
        {error && (
          <p className="px-3 py-2 rounded border border-neon-red/50 bg-neon-red/10 font-body text-neon-red text-sm">{error}</p>
        )}
        <div>
          <label className="block font-body text-white/60 text-[10px] uppercase tracking-wider mb-1">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Quiet the line"
            className="w-full px-3 py-2 rounded border border-border bg-charcoal/80 text-white font-body text-sm placeholder-white/30 focus:border-neon-cyan/50 outline-none"
            required
          />
        </div>
        <div>
          <label className="block font-body text-white/60 text-[10px] uppercase tracking-wider mb-1">Location (city district)</label>
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full px-3 py-2 rounded border border-border bg-charcoal/80 text-white font-body text-sm focus:border-neon-cyan/50 outline-none"
          >
            <option value="">— Select district —</option>
            {zones.map((z) => (
              <option key={z.id} value={z.name}>{z.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-body text-white/60 text-[10px] uppercase tracking-wider mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Narrative. No orders — just options."
            rows={3}
            className="w-full px-3 py-2 rounded border border-border bg-charcoal/80 text-white font-body text-sm placeholder-white/30 focus:border-neon-cyan/50 outline-none resize-none"
            required
          />
        </div>
        <div>
          <label className="block font-body text-white/60 text-[10px] uppercase tracking-wider mb-1">Reputation reward</label>
          <input
            type="number"
            min={0}
            value={reputationReward}
            onChange={(e) => setReputationReward(Number(e.target.value) || 0)}
            className="w-full px-3 py-2 rounded border border-border bg-charcoal/80 text-white font-body text-sm focus:border-neon-cyan/50 outline-none"
          />
        </div>
        <div>
          <label className="block font-body text-white/60 text-[10px] uppercase tracking-wider mb-1">Scenario tag</label>
          <select
            value={scenario}
            onChange={(e) => setScenario(e.target.value)}
            className="w-full px-3 py-2 rounded border border-border bg-charcoal/80 text-white font-body text-sm focus:border-neon-cyan/50 outline-none"
          >
            {SCENARIO_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 rounded border-2 border-vice-teal bg-vice-teal/20 font-display-vice text-vice-teal text-sm tracking-wider hover:bg-vice-teal/30 transition-colors disabled:opacity-60"
        >
          {submitting ? 'Creating…' : 'Create Mission'}
        </button>
      </form>
    </motion.section>
  )
}

export default function NarrativeFeed() {
  const { user, refreshUser } = useAuth()
  const { zones, respectLevel, warnings, addWarning, applyOutcome, influencerRep, currentInfluencerId, cityScenario, setScenario, setServerPromotion } = useCityState()
  const [tab, setTab] = useState('missions')
  const [apiMissions, setApiMissions] = useState([])
  const [missionsLoading, setMissionsLoading] = useState(true)
  const [missionsError, setMissionsError] = useState('')
  const [lastSignal, setLastSignal] = useState(null)

  const isInfluencer = user?.role === 'influencer'
  const isCitizen = user?.role === 'citizen'

  const fetchMissions = useCallback(async () => {
    setMissionsError('')
    try {
      const { missions } = await missionsApi.list()
      setApiMissions(missions || [])
    } catch (err) {
      setMissionsError(err.message || 'Failed to load missions')
      setApiMissions([])
    } finally {
      setMissionsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchMissions()
  }, [fetchMissions])

  const missionPosts = useMemo(() => apiMissionsToFeedItems(apiMissions), [apiMissions])
  const zoneMissions = useMemo(() => buildMissions(zones, respectLevel, cityScenario), [zones, respectLevel, cityScenario])
  const warningPosts = useMemo(() => generateWarningPosts(zones, warnings), [zones, warnings])

  const zoneName = (id) => zones?.find((z) => z.id === id)?.name ?? 'Unknown'
  const items = tab === 'warnings' ? warningPosts : missionPosts
  const CardComponent = tab === 'warnings' ? InfluencerWarningCard : InfluencerMissionCard
  const firstZoneId = zones?.[0]?.id ?? 'meridian'

  const onCompleteMission = async (missionId) => {
    try {
      const res = await missionsApi.complete(missionId)
      applyOutcome({ zoneId: firstZoneId, newMood: undefined, respectDelta: 1 })
      fetchMissions()
      await refreshUser() // update citizen reputation (and role if promoted)
      if (res.promoted && res.influencerId && setServerPromotion) {
        setServerPromotion(res.influencerId)
      }
    } catch (_) {}
  }
  const onReportMission = async (missionId) => {
    try {
      await missionsApi.report(missionId)
      fetchMissions()
    } catch (_) {}
  }

  return (
    <main className="relative min-h-screen overflow-hidden" style={{ background: 'linear-gradient(180deg, #0f0618 0%, #1a0a2e 40%, #120a1a 100%)' }}>
      <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-10" />
      <div className="absolute inset-0 bg-gradient-to-b from-vice-pink/10 via-transparent to-vice-teal/10 pointer-events-none" />

      <div className="absolute top-0 left-0 w-14 h-14 border-2 border-vice-teal/50 border-r-0 border-b-0 rounded-br" />
      <div className="absolute top-0 right-0 w-14 h-14 border-2 border-vice-teal/50 border-l-0 border-b-0 rounded-bl" />
      <div className="absolute bottom-0 left-0 w-14 h-14 border-2 border-vice-pink/40 border-r-0 border-t-0 rounded-tr" />
      <div className="absolute bottom-0 right-0 w-14 h-14 border-2 border-vice-pink/40 border-l-0 border-t-0 rounded-tl" />

      <header className="relative z-10 flex items-center justify-between px-5 md:px-8 py-4 border-b border-border/60 bg-void/50">
        <Link
          to="/city"
          className="font-body text-white/50 hover:text-neon-cyan text-sm uppercase tracking-wider transition-colors"
        >
          ← Back to city
        </Link>
        <div className="text-center">
          <h1 className="font-display-vice text-xl md:text-2xl tracking-[0.15em] text-white">
            NARRATIVE FEED
          </h1>
          <p className="font-body text-white/50 text-[10px] uppercase tracking-[0.22em] mt-0.5">
            Warnings & Missions — Accept · Report · Create
          </p>
        </div>
        <div className="w-[120px] hidden md:block" />
      </header>

      {/* Role & what you can do — so features are visible */}
      <div className="relative z-10 border-b border-border/50 bg-charcoal/40">
        <div className="max-w-3xl mx-auto px-4 md:px-8 py-3 flex flex-wrap items-center justify-center gap-4 font-body text-xs uppercase tracking-wider">
          <span className="text-white/70">
            You're in as <span className={`font-semibold ${isInfluencer ? 'text-vice-pink' : 'text-neon-cyan'}`}>{isInfluencer ? 'Influencer' : 'Citizen'}</span>
          </span>
          {isCitizen && (() => {
            const { value, level } = getReputationLevel(user?.reputation ?? 0)
            return (
              <>
                <span className="text-white/50">· Rep: <span className="text-neon-cyan font-semibold">{value}</span> · Level: <span className="text-vice-pink font-semibold">{level}</span></span>
                <span className="text-white/50">· Accept missions · <span className="text-neon-red/90">Report fake</span></span>
              </>
            )
          })()}
          {isInfluencer && (
            <span className="text-white/50">· <span className="text-neon-cyan">Create missions</span> · Post warnings · Analytics</span>
          )}
        </div>
      </div>

      <div className="relative z-10 max-w-3xl mx-auto px-4 md:px-8 py-6">
        {/* Influencer: prominent Add Warning + Add Mission */}
        {isInfluencer && (
          <section className="mb-6 rounded-xl border-2 border-vice-pink/40 bg-charcoal/60 p-4">
            <p className="font-display-vice text-vice-pink text-xs tracking-[0.2em] uppercase mb-3">Influencer — Quick actions</p>
            <div className="flex flex-wrap gap-3">
              <a href="#add-warning" className="px-5 py-2.5 rounded border-2 border-neon-amber/60 bg-neon-amber/10 font-body text-neon-amber text-sm uppercase tracking-wider hover:bg-neon-amber/20 transition-colors">
                Add Warning
              </a>
              <a href="#add-mission" className="px-5 py-2.5 rounded border-2 border-vice-teal/60 bg-vice-teal/10 font-body text-vice-teal text-sm uppercase tracking-wider hover:bg-vice-teal/20 transition-colors">
                Add Mission
              </a>
            </div>
          </section>
        )}

        {/* Influencer: Add Warning (city state) */}
        {isInfluencer && (
          <div id="add-warning">
            <CreatePostSection tab={tab} addWarning={addWarning} addMission={() => {}} />
          </div>
        )}

        {/* Influencer: Add Mission (API) — with location (city district) */}
        {isInfluencer && (
          <div id="add-mission">
            <CreateMissionForm onCreated={fetchMissions} zones={zones || []} />
          </div>
        )}

        {/* Influencer-only: mission analytics */}
        {isInfluencer && apiMissions.length > 0 && (
          <motion.section
            className="mb-6 rounded-xl border border-neon-cyan/30 bg-midnight/60 backdrop-blur-sm p-4"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <p className="font-display text-neon-cyan text-xs tracking-[0.2em] mb-3">MISSION ANALYTICS</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-body text-sm">
              <div>
                <p className="text-white/50 uppercase tracking-wider text-[10px]">Active</p>
                <p className="text-white">{apiMissions.filter((m) => m.status === 'active').length}</p>
              </div>
              <div>
                <p className="text-white/50 uppercase tracking-wider text-[10px]">Completed</p>
                <p className="text-neon-green">{apiMissions.filter((m) => m.status === 'completed').length}</p>
              </div>
              <div>
                <p className="text-white/50 uppercase tracking-wider text-[10px]">Total reports</p>
                <p className="text-white">{apiMissions.reduce((acc, m) => acc + (m.reportCount || 0), 0)}</p>
              </div>
              {currentInfluencerId && (
                <div>
                  <p className="text-white/50 uppercase tracking-wider text-[10px]">Your rep</p>
                  <p className="text-neon-amber">{influencerRep?.[currentInfluencerId] ?? 50}</p>
                </div>
              )}
            </div>
          </motion.section>
        )}

        {/* Citizen: hint that Report fake is on each mission card */}
        {isCitizen && tab === 'missions' && (
          <p className="mb-4 px-4 py-2 rounded border border-neon-cyan/30 bg-neon-cyan/5 font-body text-white/80 text-sm">
            On each mission below you can <span className="text-vice-teal font-semibold">Accept mission</span> or <span className="text-neon-red font-semibold">Report fake</span>.
          </p>
        )}

        {/* Two tabs: Warnings | Missions (Mission Terminal merged into Missions) */}
        <div className="flex gap-2 mb-6 border-b border-border/50 pb-4">
          <button
            type="button"
            onClick={() => setTab('warnings')}
            className={`px-5 py-2.5 rounded border font-body text-sm uppercase tracking-wider transition-colors ${
              tab === 'warnings'
                ? 'border-neon-amber/50 bg-neon-amber/10 text-neon-amber'
                : 'border-border/70 bg-charcoal/40 text-white/60 hover:text-white'
            }`}
          >
            Warnings
          </button>
          <button
            type="button"
            onClick={() => setTab('missions')}
            className={`px-5 py-2.5 rounded border font-body text-sm uppercase tracking-wider transition-colors ${
              tab === 'missions'
                ? 'border-neon-cyan/50 bg-neon-cyan/10 text-neon-cyan'
                : 'border-border/70 bg-charcoal/40 text-white/60 hover:text-white'
            }`}
          >
            Missions
          </button>
        </div>

        {/* Missions tab: scenario selector (for district missions) + API missions + zone missions, all with location */}
        {tab === 'missions' && (
          <div className="mb-4 p-3 rounded-lg border border-border/50 bg-charcoal/30">
            <p className="font-body text-white/50 text-[10px] uppercase tracking-wider mb-2">City scenario (district missions)</p>
            <div className="flex flex-wrap gap-2">
              {SCENARIOS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setScenario(s.id)}
                  className={`px-3 py-1.5 rounded border font-body text-xs transition-colors ${
                    cityScenario === s.id ? 'border-neon-green/40 bg-neon-green/10 text-white' : 'border-border/70 bg-charcoal/40 text-white/70 hover:text-white'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid gap-4">
          <AnimatePresence mode="wait">
            {tab === 'warnings' && warningPosts.map((item) => (
              <InfluencerWarningCard key={item.id} item={item} />
            ))}
            {tab === 'missions' && (
              <>
                {missionsError && (
                  <p className="px-3 py-2 rounded border border-neon-red/50 bg-neon-red/10 font-body text-neon-red text-sm mb-4">{missionsError}</p>
                )}
                {missionsLoading && missionPosts.length === 0 && zoneMissions.length === 0 && (
                  <p className="font-body text-white/50 text-sm uppercase tracking-wider">Loading missions…</p>
                )}
                {!missionsLoading && missionPosts.length === 0 && zoneMissions.length === 0 && !missionsError && (
                  <p className="font-body text-white/50 text-sm mb-4">
                    No missions yet.{isInfluencer ? ' Use the form above to create one.' : ' Influencers create missions; district missions appear below by scenario.'}
                  </p>
                )}
                {/* API missions (with location when set) */}
                {missionPosts.map((item) => (
                  <InfluencerMissionCard
                    key={item.id}
                    item={item}
                    onAcceptMission={onCompleteMission}
                    onReportMission={onReportMission}
                    isCitizen={isCitizen}
                  />
                ))}
                {/* Zone-based district missions (Mission Terminal merge); each shows Location: district */}
                {zoneMissions.map((m) => (
                  <ZoneMissionCard
                    key={m.id}
                    mission={m}
                    zoneName={zoneName(m.zoneId)}
                    respectLevel={respectLevel}
                    onChoose={(outcome) => {
                      applyOutcome({ zoneId: m.zoneId, newMood: outcome.newMood, respectDelta: outcome.respectDelta })
                      setLastSignal({ zoneId: m.zoneId, text: outcome.narrativeSignal })
                      refreshUser()
                    }}
                  />
                ))}
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Narrative signal overlay (after completing a district mission) */}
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

        <div className="mt-8 pt-6 border-t border-border/50">
          <p className="font-body text-white/30 text-[10px] uppercase tracking-[0.25em] text-center">
            Single city. No nearby — just the district feed.
          </p>
        </div>
      </div>
    </main>
  )
}
