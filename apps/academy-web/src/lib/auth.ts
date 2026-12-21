import { create } from 'zustand'
import { api } from './api'

export interface AcademyUser {
  telegram_user_id: number
  username: string | null
  first_name: string | null
  last_name: string | null
  email: string | null
  access_tier: string
  entitlements: {
    ib_verified: boolean
    auto_trade: boolean
    academy: boolean
    unlimited: boolean
  }
  trial: {
    status: string
    trials_left: number
    limit: number
  }
}

interface AuthState {
  user: AcademyUser | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  setAuth: (token: string, user: AcademyUser) => void
  setCookieAuth: (user: AcademyUser) => void
  hydrate: () => Promise<void>
  logout: () => void
}

const TOKEN_KEY = 'achizzyfx_academy_token'

function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

function storeToken(token: string) {
  try {
    localStorage.setItem(TOKEN_KEY, token)
  } catch { /* ignore */ }
}

function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY)
  } catch { /* ignore */ }
}

export const useAuth = create<AuthState>()((set, get) => ({
  user: null,
  token: getStoredToken(),
  isAuthenticated: false,
  isLoading: true,

  setAuth: (token: string, user: AcademyUser) => {
    storeToken(token)
    set({ token, user, isAuthenticated: true, isLoading: false })
  },

  setCookieAuth: (user: AcademyUser) => {
    clearToken()
    set({ token: null, user, isAuthenticated: true, isLoading: false })
  },

  hydrate: async () => {
    const token = getStoredToken()
    if (!token) {
      try {
        const user = await api.get<AcademyUser>('/me')
        set({ user, token: null, isAuthenticated: true, isLoading: false })
      } catch {
        set({ user: null, token: null, isAuthenticated: false, isLoading: false })
      }
      return
    }

    try {
      const user = await api.get<AcademyUser>('/me', undefined, token)
      set({ user, token, isAuthenticated: true, isLoading: false })
    } catch {
      clearToken()
      set({ user: null, token: null, isAuthenticated: false, isLoading: false })
    }
  },

  logout: () => {
    clearToken()
    api.post('/auth/logout').catch(() => {})
    set({ user: null, token: null, isAuthenticated: false })
  },
}))
