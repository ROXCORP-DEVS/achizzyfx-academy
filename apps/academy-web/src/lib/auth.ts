import { create } from 'zustand'
import { api } from './api'

export interface MemberUser {
  telegram_user_id: number
  username: string | null
  first_name: string | null
  last_name: string | null
  photo_url: string | null
  email: string | null
}

export interface MemberProfile {
  user: MemberUser
  access_tier: 'unverified' | 'ib_verified' | 'auto_trade' | 'academy' | 'full'
  gated_features: string[]
  preferences: {
    pairs: string[]
    ea_lot: string
    news_tz: number
    deriv_account: string | null
  }
  entitlements: {
    ib_verified: boolean
    auto_trade: boolean
    academy: boolean
    unlimited: boolean
    grants: Array<{ kind: string; source: string; expires_at: string | null }>
  }
  trial: {
    status: 'NONE' | 'ACTIVE' | 'EXPIRED'
    trials_left: number
    signals_received: number
    limit: number
  }
  community: {
    group_url: string
    verified: boolean
  }
  exness: {
    status: string
    exness_id: string
    last_balance_usd: string | null
    linked_at: string
  } | null
  access_request: {
    exness_id: string
    email: string
    status: string
    note: string
    requested_at: string
  } | null
  subscription: {
    id: number
    plan_code: string
    status: string
    currency: string
    amount: string
    current_period_end: string
    cancel_at_period_end: boolean
  } | null
  autotrade: {
    feed_url: string
    token: { id: number; token_prefix: string; label: string; created_at: string } | null
  }
  recent_signals: Array<{
    id: number
    generated_at: string
    symbol: string
    verdict: string
    score: number
    confidence: number
    price: string | null
  }>
  bot_link: string
  vip_channel_url: string
}

interface AuthState {
  user: MemberUser | null
  profile: MemberProfile | null
  isAuthenticated: boolean
  isLoading: boolean
  hydrate: () => Promise<void>
  logout: () => Promise<void>
  startTrial: () => Promise<void>
}

export const useAuth = create<AuthState>()((set, get) => ({
  user: null,
  profile: null,
  isAuthenticated: false,
  isLoading: true,

  hydrate: async () => {
    try {
      const profile = await api.get<MemberProfile>('/me')
      set({
        user: profile.user,
        profile,
        isAuthenticated: true,
        isLoading: false,
      })
    } catch {
      set({ user: null, profile: null, isAuthenticated: false, isLoading: false })
    }
  },

  logout: async () => {
    try {
      await api.post('/auth/logout')
    } catch {
      // ignore
    }
    set({ user: null, profile: null, isAuthenticated: false })
  },

  startTrial: async () => {
    try {
      await api.post('/trial/start')
      await get().hydrate()
    } catch (err) {
      console.error('Failed to start trial:', err)
      throw err
    }
  },
}))
