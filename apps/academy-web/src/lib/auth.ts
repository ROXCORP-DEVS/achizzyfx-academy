import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { api } from './api'

export type UserRole = 'STUDENT' | 'INSTRUCTOR' | 'ADMIN'
export type AccessTier = 'FREE_FOUNDATION' | 'IB_PRO' | 'ELITE_DESK'

export interface AuthUser {
  id: string
  email: string
  fullName: string
  role: UserRole
  tier: AccessTier
  ibVerified: boolean
  riskDisclaimerAccepted: boolean
}

interface AuthState {
  user: AuthUser | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, fullName: string, deviceFingerprint: string) => Promise<void>
  logout: () => void
  hydrate: () => void
}

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: true,

      login: async (email, fullName, deviceFingerprint) => {
        const res = await api.post<{ token: string; user: AuthUser }>('/auth/register', {
          email,
          fullName,
          deviceFingerprint,
          platform: 'WEB',
          acceptRiskDisclaimer: true,
        })
        localStorage.setItem('achizzyfx_token', res.token)
        set({ user: res.user, token: res.token, isAuthenticated: true, isLoading: false })
      },

      logout: () => {
        localStorage.removeItem('achizzyfx_token')
        set({ user: null, token: null, isAuthenticated: false, isLoading: false })
      },

      hydrate: async () => {
        const token = localStorage.getItem('achizzyfx_token')
        if (!token) {
          set({ isLoading: false })
          return
        }
        try {
          const res = await api.get<{ user: AuthUser }>('/auth/me')
          set({ user: res.user, token, isAuthenticated: true, isLoading: false })
        } catch {
          localStorage.removeItem('achizzyfx_token')
          set({ isLoading: false })
        }
      },
    }),
    {
      name: 'achizzyfx-auth',
      partialize: (state) => ({ token: state.token, user: state.user }),
    },
  ),
)
