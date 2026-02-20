import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authApi } from '../api/client'

const TOKEN_KEY = 'sanviceroy_token'
const USER_KEY = 'sanviceroy_user'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const u = localStorage.getItem(USER_KEY)
      return u ? JSON.parse(u) : null
    } catch {
      return null
    }
  })
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [loading, setLoading] = useState(!!token)

  const persist = useCallback((newToken, newUser) => {
    if (newToken) localStorage.setItem(TOKEN_KEY, newToken)
    else localStorage.removeItem(TOKEN_KEY)
    if (newUser) localStorage.setItem(USER_KEY, JSON.stringify(newUser))
    else localStorage.removeItem(USER_KEY)
    setToken(newToken)
    setUser(newUser)
  }, [])

  const login = useCallback(async (email, password) => {
    const { token: t, user: u } = await authApi.login(email, password)
    persist(t, u)
    return u
  }, [persist])

  const register = useCallback(async (email, password) => {
    const { token: t, user: u } = await authApi.register(email, password)
    persist(t, u)
    return u
  }, [persist])

  const loginInfluencer = useCallback(async (influencerId) => {
    const { token: t, user: u } = await authApi.loginInfluencer(influencerId)
    persist(t, u)
    return u
  }, [persist])

  const logout = useCallback(() => {
    persist(null, null)
  }, [persist])

  const refreshUser = useCallback(async () => {
    if (!token) return
    try {
      const { user: u } = await authApi.me()
      setUser(u)
      localStorage.setItem(USER_KEY, JSON.stringify(u))
    } catch (_) {}
  }, [token])

  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }
    authApi.me()
      .then(({ user: u }) => {
        setUser(u)
        localStorage.setItem(USER_KEY, JSON.stringify(u))
      })
      .catch(() => {
        persist(null, null)
      })
      .finally(() => setLoading(false))
  }, [token, persist])

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token,
    login,
    register,
    loginInfluencer,
    logout,
    refreshUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
