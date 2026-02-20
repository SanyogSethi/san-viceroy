import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'

const PREDEFINED_INFLUENCERS = [
  { id: 'river', name: 'River' },
  { id: 'nexus', name: 'Nexus' },
  { id: 'echo', name: 'Echo' },
  { id: 'void', name: 'Void' },
]

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { register, login, loginInfluencer } = useAuth()
  const [mode, setMode] = useState('login') // 'login' | 'register' | 'influencer'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [influencerId, setInfluencerId] = useState('river')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const from = location.state?.from?.pathname || '/city'

  const handleCitizenSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      if (mode === 'register') {
        await register(email, password)
      } else {
        await login(email, password)
      }
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.message || 'Failed')
    } finally {
      setSubmitting(false)
    }
  }

  const handleInfluencerSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await loginInfluencer(influencerId)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.message || 'Failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden" style={{ background: 'linear-gradient(180deg, #0f0618 0%, #1a0a2e 50%, #120a1a 100%)' }}>
      <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-20" />
      <div className="absolute inset-0 bg-gradient-to-b from-vice-pink/10 via-transparent to-vice-teal/10 pointer-events-none" />
      <div className="absolute top-0 left-0 w-14 h-14 border-2 border-vice-teal/50 border-r-0 border-b-0 rounded-br" />
      <div className="absolute top-0 right-0 w-14 h-14 border-2 border-vice-teal/50 border-l-0 border-b-0 rounded-bl" />
      <div className="absolute bottom-0 left-0 w-14 h-14 border-2 border-vice-pink/40 border-r-0 border-t-0 rounded-tr" />
      <div className="absolute bottom-0 right-0 w-14 h-14 border-2 border-vice-pink/40 border-l-0 border-t-0 rounded-tl" />

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 py-12">
        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Link
            to="/"
            className="inline-block font-body text-white/50 hover:text-neon-cyan text-sm uppercase tracking-wider mb-6 transition-colors"
          >
            ← Back
          </Link>
          <h1 className="font-display-vice text-3xl tracking-[0.2em] text-white mb-1">
            SAN VICEROY
          </h1>
          <p className="font-body text-white/50 text-xs uppercase tracking-wider mb-8">
            Authenticate to enter the city
          </p>

          {/* Tabs */}
          <div className="flex gap-2 mb-6 border-b border-border/50 pb-4">
            <button
              type="button"
              onClick={() => { setMode('login'); setError('') }}
              className={`px-4 py-2 rounded border font-body text-xs uppercase tracking-wider transition-colors ${
                mode === 'login' ? 'border-neon-cyan/50 bg-neon-cyan/10 text-neon-cyan' : 'border-border/70 text-white/60 hover:text-white'
              }`}
            >
              Citizen login
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setError('') }}
              className={`px-4 py-2 rounded border font-body text-xs uppercase tracking-wider transition-colors ${
                mode === 'register' ? 'border-neon-cyan/50 bg-neon-cyan/10 text-neon-cyan' : 'border-border/70 text-white/60 hover:text-white'
              }`}
            >
              Register
            </button>
            <button
              type="button"
              onClick={() => { setMode('influencer'); setError('') }}
              className={`px-4 py-2 rounded border font-body text-xs uppercase tracking-wider transition-colors ${
                mode === 'influencer' ? 'border-neon-amber/50 bg-neon-amber/10 text-neon-amber' : 'border-border/70 text-white/60 hover:text-white'
              }`}
            >
              Influencer
            </button>
          </div>

          {error && (
            <p className="mb-4 px-3 py-2 rounded border border-neon-red/50 bg-neon-red/10 font-body text-neon-red text-sm">
              {error}
            </p>
          )}

          {(mode === 'login' || mode === 'register') && (
            <form onSubmit={handleCitizenSubmit} className="space-y-4">
              <div>
                <label className="block font-body text-white/60 text-[10px] uppercase tracking-wider mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded border border-border bg-charcoal/80 text-white font-body focus:border-neon-cyan/50 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block font-body text-white/60 text-[10px] uppercase tracking-wider mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded border border-border bg-charcoal/80 text-white font-body focus:border-neon-cyan/50 outline-none"
                  required
                  minLength={4}
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full px-4 py-3 rounded border border-neon-cyan/50 bg-neon-cyan/10 font-body text-neon-cyan text-sm uppercase tracking-wider hover:bg-neon-cyan/20 transition-colors disabled:opacity-60"
              >
                {submitting ? '…' : mode === 'register' ? 'Register' : 'Login'}
              </button>
            </form>
          )}

          {mode === 'influencer' && (
            <form onSubmit={handleInfluencerSubmit} className="space-y-4">
              <p className="font-body text-white/50 text-xs mb-4">
                No public registration. Select a predefined account.
              </p>
              <div>
                <label className="block font-body text-white/60 text-[10px] uppercase tracking-wider mb-1">Account</label>
                <select
                  value={influencerId}
                  onChange={(e) => setInfluencerId(e.target.value)}
                  className="w-full px-4 py-3 rounded border border-border bg-charcoal/80 text-white font-body focus:border-neon-amber/50 outline-none"
                >
                  {PREDEFINED_INFLUENCERS.map((inf) => (
                    <option key={inf.id} value={inf.id}>{inf.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-body text-white/60 text-[10px] uppercase tracking-wider mb-1">Password (demo: influencer)</label>
                <input
                  type="password"
                  placeholder="influencer"
                  className="w-full px-4 py-3 rounded border border-border bg-charcoal/80 text-white font-body focus:border-neon-amber/50 outline-none"
                  readOnly
                  onFocus={(e) => e.target.blur()}
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full px-4 py-3 rounded border border-neon-amber/50 bg-neon-amber/10 font-body text-neon-amber text-sm uppercase tracking-wider hover:bg-neon-amber/20 transition-colors disabled:opacity-60"
              >
                {submitting ? '…' : 'Enter as Influencer'}
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </main>
  )
}
