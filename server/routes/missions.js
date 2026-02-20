import { Router } from 'express'
import { Mission } from '../models/Mission.js'
import { User } from '../models/User.js'
import { authenticate, requireRole } from '../middleware/auth.js'
import { redactText } from '../utils/censor.js'

const router = Router()
const REPORT_THRESHOLD = 5

// GET /api/missions — list missions (active + completed; optional filter)
router.get('/', authenticate, async (req, res) => {
  try {
    const { status } = req.query
    const filter = status ? { status } : { status: { $in: ['active', 'completed'] } }
    const missions = await Mission.find(filter)
      .sort({ createdAt: -1 })
      .lean()
    res.json({ missions: missions.map((m) => ({ ...m, id: m._id.toString() })) })
  } catch (e) {
    res.status(500).json({ error: e.message || 'Failed to fetch missions' })
  }
})

// POST /api/missions — create mission (influencer only); censorship applied
router.post('/', authenticate, requireRole('influencer'), async (req, res) => {
  try {
    const { title, description, reputationReward, scenario } = req.body
    if (!title || !description) {
      return res.status(400).json({ error: 'Title and description required' })
    }
    const mission = await Mission.create({
      title: redactText(title),
      description: redactText(description),
      reputationReward: Math.max(0, Number(reputationReward) || 1),
      scenario: ['default', 'crisis', 'election', 'protest'].includes(scenario) ? scenario : 'default',
      status: 'active',
      createdBy: req.user._id,
      influencerId: req.user.influencerId || 'river',
      reportCount: 0,
      reporters: [],
    })
    res.status(201).json({
      mission: { ...mission.toObject(), id: mission._id.toString() },
    })
  } catch (e) {
    res.status(500).json({ error: e.message || 'Failed to create mission' })
  }
})

// PATCH /api/missions/:id/report — report mission (citizen)
router.patch('/:id/report', authenticate, async (req, res) => {
  try {
    const mission = await Mission.findById(req.params.id)
    if (!mission) return res.status(404).json({ error: 'Mission not found' })
    if (mission.status !== 'active') return res.status(400).json({ error: 'Mission not active' })
    const reporterId = req.user._id.toString()
    if (mission.reporters.includes(reporterId)) {
      return res.status(400).json({ error: 'Already reported' })
    }
    mission.reporters.push(reporterId)
    mission.reportCount = mission.reporters.length
    if (mission.reportCount >= REPORT_THRESHOLD) {
      mission.status = 'dismissed'
    }
    await mission.save()
    res.json({ mission: { ...mission.toObject(), id: mission._id.toString() } })
  } catch (e) {
    res.status(500).json({ error: e.message || 'Failed to report' })
  }
})

// PATCH /api/missions/:id/complete — complete mission; citizens earn reputation
router.patch('/:id/complete', authenticate, async (req, res) => {
  try {
    const mission = await Mission.findById(req.params.id)
    if (!mission) return res.status(404).json({ error: 'Mission not found' })
    if (mission.status !== 'active') return res.status(400).json({ error: 'Mission not active' })
    mission.status = 'completed'
    await mission.save()

    let newReputation = req.user.reputation
    if (req.user.role === 'citizen') {
      const reward = Math.max(0, Number(mission.reputationReward) || 1)
      await User.updateOne(
        { _id: req.user._id },
        { $inc: { reputation: reward } }
      )
      newReputation = (req.user.reputation || 0) + reward
    }

    res.json({
      mission: { ...mission.toObject(), id: mission._id.toString() },
      reputation: newReputation,
    })
  } catch (e) {
    res.status(500).json({ error: e.message || 'Failed to complete' })
  }
})

export default router
