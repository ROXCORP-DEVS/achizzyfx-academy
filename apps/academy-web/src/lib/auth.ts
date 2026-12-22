import { create } from 'zustand'
import { api } from './api'

// ── aegisbot GET /api/me contract (nested) ─────────────────────────────────
export interface MeUser {
  telegram_user_id: number | null
  username: string | null
  first_name: string | null
  last_name: string | null
  photo_url: string | null
  email: string | null
}

export interface Entitlements {
  ib_verified: boolean
  auto_trade: boolean
  academy: boolean
  unlimited: boolean
  grants: Array<{ kind: string; source: string; expires_at: string | null }>
}
export type AccessTier = 'unverified' | 'ib_verified' | 'auto_trade' | 'academy' | 'full'

export interface TrialState {
  status: 'ACTIVE' | 'EXPIRED' | 'NONE'
  trials_left: number
  signals_received: number
  limit: number
}

export interface SubscriptionState {
  id: number
  plan_code: string
  plan_name: string
  status: string
  currency: string
  amount: string
  current_period_end: string
  cancel_at_period_end: boolean
}

export interface ExnessState {
  status: string
  exness_id: string | null
  last_balance_usd: number | null
  linked_at: string | null
  linked: boolean
}

export interface MeResponse {
  user: MeUser
  access_tier: AccessTier
  gated_features: string[]
  entitlements: Entitlements
  trial: TrialState
  subscription: SubscriptionState | null
  exness: ExnessState | null
  autotrade: unknown
  preferences: unknown
  community: unknown
  access_request: unknown
  onboarding_completed?: boolean
}

// ── normalized profile consumed across the UI ──────────────────────────────
export interface AcademyUser {
  id: string
  email: string | null
  fullName: string | null
  first_name: string | null
  last_name: string | null
  username: string | null
  photo_url: string | null
  telegram_user_id: number | null
  telegramUsername: string | null
  telegramLinked: boolean
  access_tier: AccessTier
  tier: string
  ibVerified: boolean
  autoTrade: boolean
  academyActive: boolean
  unlimited: boolean
  isAdmin: boolean
  entitlements: Entitlements
  trial: TrialState
  subscription: SubscriptionState | null
  exness: ExnessState | null
  autotrade: unknown
  gated_features: string[]
}

const EMPTY_ENTITLEMENTS: Entitlements = {
  ib_verified: false,
  auto_trade: false,
  academy: false,
  unlimited: false,
  grants: [],
}

// access_tier is the canonical entitlement signal from the auth host; the UI
// still keys off legacy tier names in a few places, so expose both.
const TIER_MAP: Record<AccessTier, string> = {
  unverified: 'FREE_FOUNDATION',
  ib_verified: 'IB_PRO',
  auto_trade: 'ELITE_DESK',
  academy: 'ELITE_DESK',
  full: 'ELITE_DESK',
}

export function normalizeMe(me: MeResponse): AcademyUser {
  const u = me.user ?? ({} as MeUser)
  const e = me.entitlements ?? EMPTY_ENTITLEMENTS
  const access = me.access_tier ?? 'unverified'
  const fullName = [u.first_name, u.last_name].filter(Boolean).join(' ').trim() || null
  return {
    id: u.telegram_user_id != null ? String(u.telegram_user_id) : '',
    email: u.email ?? null,
    fullName,
    first_name: u.first_name ?? null,
    last_name: u.last_name ?? null,
    username: u.username ?? null,
    photo_url: u.photo_url ?? null,
    telegram_user_id: u.telegram_user_id ?? null,
    telegramUsername: u.username ?? null,
    telegramLinked: u.telegram_user_id != null,
    access_tier: access,
    tier: TIER_MAP[access] ?? 'FREE_FOUNDATION',
    ibVerified: !!e.ib_verified,
    autoTrade: !!e.auto_trade,
    academyActive: !!e.academy,
    unlimited: !!e.unlimited,
    // The auth host expresses staff access as an 'admin' grant kind, which also
    // implies auto_trade + unlimited. Nothing else in /me distinguishes staff.
    isAdmin: e.grants?.some((g) => g.kind === 'admin') ?? false,
    entitlements: e,
    trial: me.trial ?? { status: 'NONE', trials_left: 0, signals_received: 0, limit: 0 },
    subscription: me.subscription ?? null,
    exness: me.exness ?? null,
    autotrade: me.autotrade ?? null,
    gated_features: me.gated_features ?? [],
  }
}

interface AuthState {
  user: AcademyUser | null
  isAuthenticated: boolean
  isLoading: boolean
  refresh: () => Promise<AcademyUser | null>
  hydrate: () => Promise<void>
  logout: () => void
}

// The auth host (aegisbot) sets an HttpOnly aegis_session cookie on
// Domain=.achizzyfx.com. academy.achizzyfx.com is a sibling subdomain, so the
// browser replays it to this SPA's /api proxy and the LMS sees the same session.
// That is why there is no bearer token here — the cookie IS the session.
export const useAuth = create<AuthState>()((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  refresh: async () => {
    try {
      const me = await api.get<MeResponse>('/me')
      const user = normalizeMe(me)
      set({ user, isAuthenticated: true, isLoading: false })
      return user
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false })
      return null
    }
  },

  hydrate: async () => {
    await get().refresh()
  },

  logout: () => {
    api.post('/auth/logout').catch(() => {})
    set({ user: null, isAuthenticated: false })
  },
}))
