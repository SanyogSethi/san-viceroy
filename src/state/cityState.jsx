import { createContext, useContext, useMemo, useReducer, useEffect } from 'react'

// ─── DESIGN INTENT ─────────────────────────────────────────────────────────
// Single source of truth for the city: districts + moods + respect profile.
// Completing missions should visibly shift the city (mood + access), not just
// tick a checkbox. Respect is internal numeric; the UI never shows numbers.
// ───────────────────────────────────────────────────────────────────────────

const CityStateContext = createContext(null)

const initialZones = [
  {
    id: 'meridian',
    name: 'Meridian Quarter',
    mood: 'panic',
    teaser: 'Choices in the dark.',
    narrative:
      'Rumours of supply shortages moved through the quarter last night. People are making choices in the dark. Some are sharing; others are holding. The street has a voice — and it’s splitting.',
  },
  {
    id: 'harbour',
    name: 'Harbour Reach',
    mood: 'cooperation',
    teaser: 'The docks found a rhythm.',
    narrative:
      'The docks decided to coordinate. No one ordered it. Someone started a roster for night watch; within hours the whole strip had a rhythm. This is what the city looks like when it chooses to listen.',
  },
  {
    id: 'towers',
    name: 'The Towers',
    mood: 'attention_storm',
    teaser: 'A mood is spreading.',
    narrative:
      'Something is spreading here. Not a fact — a mood. Screens and conversations are feeding the same story in different words. The district is vibrating. Influence is doing the work.',
  },
  {
    id: 'oldgate',
    name: 'Old Gate',
    mood: 'cooperation',
    teaser: 'Reputation moves faster.',
    narrative:
      'The old market has a rule: you don’t take more than you need. Nobody enforces it. It’s just what people do here. Reputation moves faster than any bulletin.',
  },
  {
    id: 'rift',
    name: 'The Rift',
    mood: 'panic',
    teaser: 'One spark away.',
    narrative:
      'Tension is high. A few bad outcomes have turned into a shared script. People are choosing sides based on stories, not evidence. The zone is one spark away from a cascade.',
  },
  {
    id: 'canopy',
    name: 'Canopy',
    mood: 'attention_storm',
    teaser: 'Attention is scarce.',
    narrative:
      'Information is flowing in every direction. Hard to tell what’s signal and what’s noise. The district isn’t confused — it’s overloaded. Attention is the scarce resource.',
  },
]

const respectProfiles = [
  {
    title: 'Ghost Asset',
    status: 'Unseen. Untouchable. Untrusted.',
    auraClass: 'ring-1 ring-white/10 shadow-[0_0_30px_rgba(255,255,255,0.06)]',
  },
  {
    title: 'Known Variable',
    status: 'People remember you. Systems watch you.',
    auraClass: 'ring-1 ring-neon-cyan/30 shadow-[0_0_40px_rgba(0,245,255,0.18)]',
  },
  {
    title: 'Neighborhood Myth',
    status: 'Doors open. Stories bend.',
    auraClass: 'ring-1 ring-neon-magenta/30 shadow-[0_0_45px_rgba(255,0,170,0.16)]',
  },
  {
    title: 'Kingmaker',
    status: 'You don’t command. You arrange.',
    auraClass: 'ring-1 ring-neon-amber/35 shadow-[0_0_50px_rgba(255,184,0,0.16)]',
  },
  {
    title: 'Viceroy Adjacent',
    status: 'The city anticipates you.',
    auraClass: 'ring-1 ring-neon-green/35 shadow-[0_0_55px_rgba(0,255,136,0.14)]',
  },
]

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n))
}

// City scenario: crisis | election | protest | default — for chaos readiness & track alignment
export const SCENARIOS = [
  { id: 'default', label: 'Default', description: 'Business as usual' },
  { id: 'crisis', label: 'Crisis', description: 'Supply shock, emergency' },
  { id: 'election', label: 'Election', description: 'Voting, civic engagement' },
  { id: 'protest', label: 'Protest', description: 'Civil unrest, mobilization' },
]

// Influencer-created warnings (shown in bubble + feed). Single city — no nearby-people.
const initialWarnings = [
  { id: 'w1', title: 'Supply run — Meridian', body: 'Queue forming at the north depot. Move early or wait it out. Your call.', from: 'River', timestamp: '12m', unread: true },
  { id: 'w2', title: 'Signal spike — The Towers', body: 'Attention storm building. If you\'re posting, keep it cool.', from: 'Nexus', timestamp: '45m', unread: true },
  { id: 'w3', title: 'Docks coordination', body: 'Harbour Reach is self-organizing. Good time to show up if you want in.', from: 'Echo', timestamp: '1h', unread: false },
]

// Feedback loop: warnings → attentionStorm; missions → cooperation. Deterministic.
const INITIAL_ATTENTION_STORM = 35
const INITIAL_COOPERATION = 40
const INITIAL_CITY_TRUST = 60

// Citizen → Influencer: (1) Zone missions use respectLevel 0–4; promotion at 4. (2) API missions use DB reputation; server promotes at 5 (see server/routes/missions.js PROMOTION_REPUTATION_THRESHOLD).
export const PROMOTION_THRESHOLD = 4
// Influencer demotion when their reputation falls below this.
export const DEMOTION_THRESHOLD = 0
// Fake mission: dismiss when reportCount >= this OR reportCount/activeUsers > 0.25
export const REPORT_THRESHOLD = 5
export const ACTIVE_USERS_FOR_RATIO = 20

const AUTH_STORAGE_KEY = 'sanviceroy_auth'

// Predefined influencer ids (match NarrativeFeed INFLUENCERS). Each has a reputation.
function defaultInfluencerRep() {
  return { river: 50, nexus: 50, echo: 50, void: 50, arc: 50 }
}

function loadPersistedAuth() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) return null
    const data = JSON.parse(raw)
    if (data && (data.role === 'citizen' || data.role === 'influencer')) {
      return {
        role: data.role,
        respectLevel: typeof data.respectLevel === 'number' ? Math.min(Math.max(0, data.respectLevel), respectProfiles.length - 1) : undefined,
        currentInfluencerId: data.currentInfluencerId || null,
      }
    }
  } catch (_) {}
  return null
}

function persistAuth(role, respectLevel, currentInfluencerId) {
  try {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ role, respectLevel, currentInfluencerId: currentInfluencerId || null }))
  } catch (_) {}
}

function reducer(state, action) {
  switch (action.type) {
    case 'APPLY_OUTCOME': {
      const { zoneId, newMood, respectDelta = 0 } = action.payload
      const currentRole = state.playerRole ?? 'citizen'
      const newRespect = clamp(state.respectLevel + respectDelta, 0, respectProfiles.length - 1)
      const promoted = currentRole === 'citizen' && newRespect >= PROMOTION_THRESHOLD
      const nextRole = promoted ? 'influencer' : currentRole
      // Mission success: cooperation++, attentionStorm--
      const coop = state.cooperation ?? INITIAL_COOPERATION
      const storm = state.attentionStorm ?? INITIAL_ATTENTION_STORM
      return {
        ...state,
        respectLevel: newRespect,
        zones: state.zones.map((z) => (z.id === zoneId ? { ...z, mood: newMood ?? z.mood } : z)),
        playerRole: nextRole,
        justPromoted: promoted,
        cooperation: respectDelta > 0 ? clamp(coop + 3, 0, 100) : coop,
        attentionStorm: respectDelta > 0 ? clamp(storm - 2, 0, 100) : storm,
      }
    }
    case 'SET_SCENARIO': {
      return { ...state, cityScenario: action.payload }
    }
    case 'SET_PLAYER_ROLE': {
      return { ...state, playerRole: action.payload }
    }
    case 'CLEAR_JUST_PROMOTED': {
      return { ...state, justPromoted: false }
    }
    case 'LOGIN': {
      const { role, influencerId } = action.payload
      const isInfluencer = role === 'influencer'
      return {
        ...state,
        playerRole: isInfluencer ? 'influencer' : 'citizen',
        currentInfluencerId: isInfluencer && influencerId ? influencerId : null,
      }
    }
    case 'SERVER_PROMOTION': {
      const { influencerId } = action.payload
      return {
        ...state,
        playerRole: 'influencer',
        currentInfluencerId: influencerId || null,
        justPromoted: true,
      }
    }
    case 'LOGOUT': {
      return { ...state, playerRole: 'citizen', currentInfluencerId: null }
    }
    case 'ADD_WARNING': {
      const payload = { ...action.payload, id: action.payload.id || `w_${Date.now()}`, unread: true }
      return {
        ...state,
        warnings: [payload, ...(state.warnings || initialWarnings)],
        attentionStorm: clamp((state.attentionStorm ?? INITIAL_ATTENTION_STORM) + 8, 0, 100),
      }
    }
    case 'DISMISS_WARNING': {
      const id = action.payload
      return {
        ...state,
        warnings: (state.warnings || initialWarnings).map((w) => (w.id === id ? { ...w, unread: false } : w)),
      }
    }
    case 'MARK_ALL_WARNINGS_READ': {
      return {
        ...state,
        warnings: (state.warnings || initialWarnings).map((w) => ({ ...w, unread: false })),
      }
    }
    case 'ADD_MISSION': {
      const payload = {
        ...action.payload,
        id: action.payload.id || `m_${Date.now()}`,
        reportCount: 0,
        status: 'active',
      }
      return {
        ...state,
        missions: [payload, ...(state.missions || [])],
        cooperation: clamp((state.cooperation ?? INITIAL_COOPERATION) + 5, 0, 100),
      }
    }
    case 'REPORT_MISSION': {
      const { missionId, reporterId = 'player' } = typeof action.payload === 'object' ? action.payload : { missionId: action.payload }
      const missions = (state.missions || []).map((m) => {
        if (m.id !== missionId || m.status !== 'active') return m
        const reporters = [...(m.reporters || []), reporterId].filter((v, i, a) => a.indexOf(v) === i)
        const reportCount = (m.reportCount || 0) + 1
        const overThreshold = reportCount >= REPORT_THRESHOLD ||
          reportCount / ACTIVE_USERS_FOR_RATIO > 0.25
        return {
          ...m,
          reportCount,
          reporters,
          status: overThreshold ? 'dismissed' : 'active',
        }
      })
      const dismissed = missions.find((m) => m.id === missionId && m.status === 'dismissed')
      let next = { ...state, missions }
      if (dismissed) {
        const rep = state.influencerRep ?? defaultInfluencerRep()
        const fromKey = (dismissed.from && typeof dismissed.from === 'string' ? dismissed.from.toLowerCase().replace(/\s/g, '_') : 'river').replace(/^@/, '')
        const influencerId = fromKey in rep ? fromKey : Object.keys(rep)[0]
        next = {
          ...next,
          attentionStorm: clamp((state.attentionStorm ?? INITIAL_ATTENTION_STORM) - 5, 0, 100),
          influencerRep: {
            ...rep,
            [influencerId]: Math.max(0, (rep[influencerId] ?? 50) - 10),
          },
        }
        if (dismissed.reporters && dismissed.reporters.length > 0) {
          next = { ...next, respectLevel: clamp(state.respectLevel + 1, 0, respectProfiles.length - 1) }
        }
        const currentId = state.currentInfluencerId
        if (currentId && next.influencerRep[currentId] <= DEMOTION_THRESHOLD) {
          next = { ...next, playerRole: 'citizen', currentInfluencerId: null }
        }
      }
      return next
    }
    case 'COMPLETE_FEED_MISSION': {
      const { missionId, completerId = 'player' } = typeof action.payload === 'object' ? action.payload : { missionId: action.payload }
      const mission = (state.missions || []).find((m) => m.id === missionId)
      const wasFalseReport = mission && mission.reporters && mission.reporters.includes(completerId)
      const missions = (state.missions || []).map((m) =>
        m.id === missionId && m.status === 'active' ? { ...m, status: 'completed' } : m
      )
      return {
        ...state,
        missions,
        respectLevel: wasFalseReport ? clamp(state.respectLevel - 1, 0, respectProfiles.length - 1) : state.respectLevel,
        cooperation: clamp((state.cooperation ?? INITIAL_COOPERATION) + 2, 0, 100),
        attentionStorm: clamp((state.attentionStorm ?? INITIAL_ATTENTION_STORM) - 2, 0, 100),
      }
    }
    case 'FAKE_CRISIS_EFFECT': {
      return {
        ...state,
        attentionStorm: clamp((state.attentionStorm ?? INITIAL_ATTENTION_STORM) + 10, 0, 100),
        cityTrust: Math.max(0, (state.cityTrust ?? INITIAL_CITY_TRUST) - 5),
      }
    }
    default:
      return state
  }
}

const defaultState = {
  zones: initialZones,
  respectLevel: 1,
  cityScenario: 'default',
  warnings: initialWarnings,
  missions: [],
  playerRole: 'citizen',
  currentInfluencerId: null,
  attentionStorm: INITIAL_ATTENTION_STORM,
  cooperation: INITIAL_COOPERATION,
  cityTrust: INITIAL_CITY_TRUST,
  influencerRep: defaultInfluencerRep(),
  justPromoted: false,
}

function getInitialState() {
  const persisted = loadPersistedAuth()
  if (persisted) {
    return {
      ...defaultState,
      playerRole: persisted.role,
      respectLevel: persisted.respectLevel ?? defaultState.respectLevel,
      currentInfluencerId: persisted.currentInfluencerId ?? null,
    }
  }
  return defaultState
}

export function CityStateProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, getInitialState)

  useEffect(() => {
    persistAuth(state.playerRole ?? 'citizen', state.respectLevel ?? 1, state.currentInfluencerId)
  }, [state.playerRole, state.respectLevel, state.currentInfluencerId])

  const value = useMemo(() => {
    const respect = respectProfiles[state.respectLevel] ?? respectProfiles[0]
    const warnings = state.warnings ?? initialWarnings
    const unreadCount = warnings.filter((w) => w.unread).length
    return {
      zones: state.zones,
      respectLevel: state.respectLevel,
      respect,
      cityScenario: state.cityScenario ?? 'default',
      setScenario: (id) => dispatch({ type: 'SET_SCENARIO', payload: id }),
      applyOutcome: ({ zoneId, newMood, respectDelta }) =>
        dispatch({ type: 'APPLY_OUTCOME', payload: { zoneId, newMood, respectDelta } }),
      warnings,
      warningCount: unreadCount,
      dismissWarning: (id) => dispatch({ type: 'DISMISS_WARNING', payload: id }),
      markAllWarningsRead: () => dispatch({ type: 'MARK_ALL_WARNINGS_READ' }),
      addWarning: (w) => dispatch({ type: 'ADD_WARNING', payload: w }),
      missions: state.missions ?? [],
      addMission: (m) => dispatch({ type: 'ADD_MISSION', payload: m }),
      reportMission: (missionId, reporterId) => dispatch({ type: 'REPORT_MISSION', payload: { missionId, reporterId: reporterId ?? 'player' } }),
      completeFeedMission: (missionId, completerId) => dispatch({ type: 'COMPLETE_FEED_MISSION', payload: { missionId, completerId: completerId ?? 'player' } }),
      triggerFakeCrisis: () => dispatch({ type: 'FAKE_CRISIS_EFFECT' }),
      playerRole: state.playerRole ?? 'citizen',
      currentInfluencerId: state.currentInfluencerId ?? null,
      setPlayerRole: (role) => dispatch({ type: 'SET_PLAYER_ROLE', payload: role }),
      loginAsCitizen: () => dispatch({ type: 'LOGIN', payload: { role: 'citizen' } }),
      loginAsInfluencer: (influencerId) => dispatch({ type: 'LOGIN', payload: { role: 'influencer', influencerId } }),
      setServerPromotion: (influencerId) => dispatch({ type: 'SERVER_PROMOTION', payload: { influencerId } }),
      logout: () => dispatch({ type: 'LOGOUT' }),
      justPromoted: state.justPromoted ?? false,
      clearJustPromoted: () => dispatch({ type: 'CLEAR_JUST_PROMOTED' }),
      attentionStorm: state.attentionStorm ?? INITIAL_ATTENTION_STORM,
      cooperation: state.cooperation ?? INITIAL_COOPERATION,
      cityTrust: state.cityTrust ?? INITIAL_CITY_TRUST,
      influencerRep: state.influencerRep ?? defaultInfluencerRep(),
    }
  }, [state.respectLevel, state.zones, state.cityScenario, state.warnings, state.missions, state.playerRole, state.attentionStorm, state.cooperation, state.justPromoted, state.cityTrust, state.influencerRep, state.currentInfluencerId])

  return <CityStateContext.Provider value={value}>{children}</CityStateContext.Provider>
}

export function useCityState() {
  const ctx = useContext(CityStateContext)
  if (!ctx) throw new Error('useCityState must be used inside CityStateProvider')
  return ctx
}

