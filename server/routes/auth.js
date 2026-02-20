import { Router } from 'express'
import jwt from 'jsonwebtoken'
import { JWT_SECRET, JWT_EXPIRES_IN } from '../config.js'
import { User } from '../models/User.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()

const PREDEFINED_INFLUENCERS = [
  { id: 'river', name: 'River', email: 'river@sanviceroy.local' },
  { id: 'nexus', name: 'Nexus', email: 'nexus@sanviceroy.local' },
  { id: 'echo', name: 'Echo', email: 'echo@sanviceroy.local' },
  { id: 'void', name: 'Void', email: 'void@sanviceroy.local' },
]
const DEMO_PASSWORD = 'influencer' // same for all predefined influencers

function signToken(user) {
  return jwt.sign(
    { userId: user._id.toString(), role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  )
}

// POST /api/auth/register — citizens only
router.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' })
    }
    const existing = await User.findOne({ email: email.toLowerCase() })
    if (existing) return res.status(400).json({ error: 'Email already registered' })
    const user = await User.create({
      email: email.toLowerCase(),
      password,
      role: 'citizen',
      reputation: 0,
    })
    const token = signToken(user)
    res.status(201).json({
      token,
      user: {
        userId: user._id.toString(),
        email: user.email,
        role: user.role,
        reputation: user.reputation,
      },
    })
  } catch (e) {
    res.status(500).json({ error: e.message || 'Registration failed' })
  }
})

// POST /api/auth/login — citizen or influencer (influencer: email from predefined + password)
router.post('/login', async (req, res) => {
  try {
    const { email, password, influencerId } = req.body
    if (influencerId) {
      const inf = PREDEFINED_INFLUENCERS.find((i) => i.id === influencerId)
      if (!inf) return res.status(400).json({ error: 'Unknown influencer' })
      let user = await User.findOne({ email: inf.email }).select('+password')
      if (!user) {
        user = await User.create({
          email: inf.email,
          password: DEMO_PASSWORD,
          role: 'influencer',
          reputation: 50,
          influencerId: inf.id,
        })
      } else {
        const ok = await user.comparePassword(password || DEMO_PASSWORD)
        if (!ok) return res.status(401).json({ error: 'Invalid password' })
      }
      const token = signToken(user)
      return res.json({
        token,
        user: {
          userId: user._id.toString(),
          email: user.email,
          role: user.role,
          reputation: user.reputation,
          influencerId: user.influencerId,
        },
      })
    }
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' })
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password')
    if (!user) return res.status(401).json({ error: 'Invalid email or password' })
    if (user.role !== 'citizen') return res.status(401).json({ error: 'Use influencer login' })
    const ok = await user.comparePassword(password)
    if (!ok) return res.status(401).json({ error: 'Invalid email or password' })
    const token = signToken(user)
    res.json({
      token,
      user: {
        userId: user._id.toString(),
        email: user.email,
        role: user.role,
        reputation: user.reputation,
      },
    })
  } catch (e) {
    res.status(500).json({ error: e.message || 'Login failed' })
  }
})

// GET /api/auth/me — current user (protected)
router.get('/me', authenticate, (req, res) => {
  res.json({
    user: {
      userId: req.user._id.toString(),
      email: req.user.email,
      role: req.user.role,
      reputation: req.user.reputation,
      influencerId: req.user.influencerId || null,
    },
  })
})

export default router
