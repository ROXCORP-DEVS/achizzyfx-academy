/* Dev-only visual harness for the member portal.
   The portal is gated by an HttpOnly .achizzyfx.com cookie that cannot exist on
   localhost, so this entry fakes the session and the API responses, letting the
   portal chrome be screenshotted without credentials.
   Reachable at /preview.html. Not linked from the app router. */
import { StrictMode, type ComponentType } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import '../index.css'
import { normalizeMe, useAuth, type MeResponse } from '../lib/auth'
import { PortalLayout } from '../components/layout/PortalLayout'
import { DeskDashboard } from '../pages/portal/DeskDashboard'
import { SignalsPage } from '../pages/portal/SignalsPage'
import { AutoTradePage } from '../pages/portal/AutoTradePage'
import { JournalPage } from '../pages/portal/JournalPage'
import { AcademyPage } from '../pages/portal/AcademyPage'
import { CurriculumMap } from '../pages/portal/CurriculumMap'
import { LessonPlayer } from '../pages/portal/LessonPlayer'
import { BillingPage } from '../pages/portal/BillingPage'
import { ToolkitHub } from '../pages/portal/ToolkitHub'
import { AccountPage } from '../pages/portal/AccountPage'
import { LiveDesk } from '../pages/portal/LiveDesk'

const params = new URLSearchParams(window.location.search)
const tier = (params.get('tier') || 'full') as MeResponse['access_tier']

const me: MeResponse = {
  user: {
    telegram_user_id: 48211907,
    username: 'chizzy',
    first_name: 'Chizzy',
    last_name: 'Okonkwo',
    photo_url: null,
    email: 'chizzy@example.com',
  },
  access_tier: tier,
  gated_features: tier === 'full' ? [] : ['academy'],
  entitlements: {
    ib_verified: tier !== 'unverified',
    auto_trade: tier === 'full' || tier === 'auto_trade',
    academy: tier === 'full' || tier === 'academy',
    unlimited: tier === 'full',
    grants: tier === 'full' ? [{ kind: 'admin', source: 'manual', expires_at: null }] : [],
  },
  trial: { status: 'ACTIVE', trials_left: 2, signals_received: 3, limit: 5 },
  subscription: {
    id: 91,
    plan_code: 'elite_desk_monthly',
    plan_name: 'Elite Desk Monthly',
    status: 'ACTIVE',
    currency: 'USD',
    amount: '50.00',
    current_period_end: '2027-01-18T00:00:00.000Z',
    cancel_at_period_end: false,
  },
  exness: { status: 'VERIFIED', exness_id: '1028456', last_balance_usd: 4820.5, linked_at: '2026-08-02T00:00:00.000Z', linked: true },
  autotrade: { enabled: true, strategy: 'Trend Continuation', lot_mode: 'fixed', lots: 0.02, copies: 12 },
  preferences: { email: true, telegram: true, push: false },
  community: { rank: 14, streak_days: 23 },
  access_request: null,
  onboarding_completed: true,
}

const signals = Array.from({ length: 6 }).map((_, i) => ({
  id: 1000 + i,
  generated_at: new Date(Date.now() - i * 47 * 60000).toISOString(),
  symbol: ['XAUUSD', 'EURUSD', 'GBPJPY', 'USDJPY', 'BTCUSD', 'USDCAD'][i],
  direction: i % 3 === 0 ? 'SELL' : 'BUY',
  verdict: i % 3 === 0 ? 'SELL' : 'BUY',
  score: 72 + i * 3,
  confidence: 58 + i * 6,
  price: (2318.4 + i * 3.2).toFixed(2),
}))

const journal = Array.from({ length: 8 }).map((_, i) => ({
  id: 500 + i,
  symbol: ['XAUUSD', 'EURUSD', 'GBPUSD', 'USDJPY'][i % 4],
  direction: i % 2 ? 'BUY' : 'SELL',
  entry_price: (1.0842 + i * 0.0031).toFixed(4),
  exit_price: (1.0869 + i * 0.0022).toFixed(4),
  lots: (0.02 + i * 0.01).toFixed(2),
  pnl: [142.5, -68.2, 96.4, 211.8, -44.1, 78.9, 133.2, -29.4][i],
  r_multiple: [1.8, -0.6, 1.2, 2.6, -0.5, 1.0, 1.6, -0.4][i],
  setup: ['Trend continuation', 'Session breakout', 'Pullback to EMA', 'Range fade'][i % 4],
  opened_at: new Date(Date.now() - i * 86400000).toISOString(),
  notes: 'Followed the desk plan; managed to 2R.',
}))

const modules = Array.from({ length: 5 }).map((_, i) => ({
  id: 10 + i,
  title: ['Risk Foundations', 'Market Structure', 'Liquidity & Order Blocks', 'Execution Models', 'Trading Psychology'][i],
  slug: `module-${i + 1}`,
  description: 'Core discipline for protecting capital before chasing it.',
  position: i + 1,
  is_locked: i > 2,
  is_completed: i < 2,
  progress_percent: i < 2 ? 100 : i === 2 ? 45 : 0,
  lesson_count: 6,
  lessons_completed: i < 2 ? 6 : i === 2 ? 3 : 0,
  duration_minutes: 48 + i * 12,
  icon: 'shield',
}))

const lessons = Array.from({ length: 6 }).map((_, i) => ({
  id: 100 + i,
  module_id: 10,
  title: ['Position sizing math', 'Stop placement logic', 'Risk per trade', 'Correlation exposure', 'Drawdown rules', 'Journal review loop'][i],
  slug: `lesson-${i + 1}`,
  position: i + 1,
  duration_minutes: 8 + i * 3,
  is_completed: i < 3,
  is_locked: i > 4,
  content_type: i === 0 ? 'video' : 'article',
  video_url: i === 0 ? 'https://example.com/clip.mp4' : null,
  body: '## Why size beats signal\n\nMost blown accounts are an execution problem, not an analysis problem.\n\n- Fix risk per trade first\n- Then think about entries',
})).flat()

const lms = {
  'lms/profile': { full_name: 'Chizzy Okonkwo', email: 'chizzy@example.com', tier: 'ELITE_DESK', streak_days: 23, xp: 4820, level: 7, lessons_completed: 18, lessons_total: 42, join_date: '2026-08-02' },
  'lms/dashboard': { streak_days: 23, xp: 4820, level: 7, lessons_completed: 18, lessons_total: 42, win_rate: 63, modules },
  'lms/modules': { modules },
  'lms/modules/1': { module: modules[0], lessons },
  'lms/modules/1/lessons': { lessons },
  'lms/lessons/100': { lesson: lessons[0], module: modules[0], next_lesson: lessons[1], progress: { completed: false, percent: 0 } },
  'lms/lessons/100/progress': { ok: true },
  'lms/journal': { trades: journal, stats: { total: 8, wins: 5, losses: 3, win_rate: 62.5, pnl: 521.1, avg_r: 0.96, best: 211.8, worst: -68.2, streak: 3 } },
  'lms/journal/stats': { total: 8, wins: 5, losses: 3, win_rate: 62.5, pnl: 521.1, avg_r: 0.96, best: 211.8, worst: -68.2, streak: 3 },
  'lms/gamification': { xp: 4820, level: 7, streak_days: 23, badges: [{ id: 1, name: 'Discipline I', icon: 'shield' }], rank: 14 },
  'lms/badges': { badges: [{ id: 1, name: 'Discipline I', description: 'Ten rule-compliant trades', icon: 'shield', earned: true }, { id: 2, name: 'Consistency', description: 'Five-day streak', icon: 'flame', earned: true }] },
  'lms/equity': { points: journal.map((t, i) => ({ date: t.opened_at, equity: 4200 + t.pnl - i * 3 })) },
  'lms/analytics': { setups: [{ setup: 'Trend continuation', trades: 4, win_rate: 75, pnl: 320 }], symbols: [{ symbol: 'XAUUSD', trades: 3, win_rate: 66, pnl: 210 }] },
}

const other: Record<string, unknown> = {
  signals: { signals, total: signals.length },
  'signals/latest': signals.slice(0, 3),
  'signals/stats': { win_rate: 64, total: 128, weekly: 22 },
  autotrade: { enabled: true, strategy: 'Trend Continuation', lots: 0.02, status: 'RUNNING', copies: 12, vps: 'online', ea_key: 'EA-9F2C-7741' },
  'autotrade/status': { enabled: true, status: 'RUNNING', copies: 12, today_pnl: 84.2, exposure_lots: 0.06 },
  'autotrade/history': { trades: journal.slice(0, 5) },
  me: null,
  'billing/plans': { plans: [
    { code: 'starter', name: 'Signal Starter', price_usd: 25, interval: 'monthly', features: ['Live signals', 'Telegram alerts', 'Weekly outlook'], popular: false },
    { code: 'elite_desk_monthly', name: 'Elite Desk', price_usd: 50, interval: 'monthly', features: ['Everything in Starter', 'Auto-trade execution', 'Full Academy', 'Journal analytics'], popular: true },
    { code: 'pro_annual', name: 'Elite Desk Annual', price_usd: 500, interval: 'yearly', features: ['Two months free', 'Priority desk support'], popular: false },
  ] },
  'billing/invoices': { invoices: [
    { id: 1, created_at: '2026-12-01T09:12:00.000Z', amount: '50.00', currency: 'USD', status: 'PAID', plan: 'Elite Desk Monthly' },
    { id: 2, created_at: '2026-11-01T08:03:00.000Z', amount: '50.00', currency: 'USD', status: 'PAID', plan: 'Elite Desk Monthly' },
    { id: 3, created_at: '2026-10-01T11:44:00.000Z', amount: '25.00', currency: 'USD', status: 'FAILED', plan: 'Signal Starter' },
  ] },
  'billing/subscription': { plan_code: 'elite_desk_monthly', status: 'ACTIVE', current_period_end: '2027-01-18T00:00:00.000Z', cancel_at_period_end: false },
  'integrations/exness': { status: 'VERIFIED', linked: true, exness_id: '1028456', last_balance_usd: 4820.5 },
  toolkit: { tools: [
    { id: 'position-size', name: 'Position Size Calculator', description: 'Risk-based lot sizing for any symbol and stop distance.', icon: 'calculator', path: '/tools/position-size' },
    { id: 'risk-reward', name: 'Risk / Reward Planner', description: 'Model partial take-profits before you enter.', icon: 'scale', path: '/tools/risk-reward' },
    { id: 'pip-value', name: 'Pip Value Table', description: 'Account-currency pip values per lot.', icon: 'list', path: '/tools/pip-value' },
    { id: 'drawdown', name: 'Drawdown Guard', description: 'Find your daily stop before the market does.', icon: 'shield', path: '/tools/drawdown' },
  ] },
  'tools/list': { tools: [] },
  community: { rank: 14, members: 3120 },
  announcements: { items: [{ id: 1, title: 'XAUUSD session notes published', body: 'New desk readout for the London open.', created_at: new Date(Date.now() - 3600_000).toISOString() }] },
}

function canned(path: string): unknown | undefined {
  const clean = path.replace(/^\/api\//, '').split('?')[0]
  if (clean === 'me') return me
  if (clean in lms) return lms[clean as keyof typeof lms]
  if (clean in other) return other[clean]
  // Nested LMS ids (modules/3, lessons/104) resolve to the nearest fixture shape.
  if (clean.startsWith('lms/lessons/')) return { lesson: lessons[0], module: modules[0], next_lesson: lessons[1], progress: { completed: false, percent: 0 } }
  if (clean.startsWith('lms/modules/')) return { module: modules[0], lessons }
  return undefined
}

const nativeFetch = window.fetch.bind(window)
window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
  if (url.includes('/api/')) {
    const path = url.slice(url.indexOf('/api/'))
    const data = canned(path)
    if (data !== undefined) {
      return new Response(JSON.stringify(data), { status: 200, headers: { 'content-type': 'application/json' } })
    }
    return new Response(JSON.stringify({ error: { code: 'NOT_STUBBED', message: `no fixture for ${path}` } }), { status: 404, headers: { 'content-type': 'application/json' } })
  }
  return nativeFetch(input, init)
}

const PAGES: Record<string, ComponentType> = {
  desk: DeskDashboard,
  signals: SignalsPage,
  autotrade: AutoTradePage,
  journal: JournalPage,
  academy: AcademyPage,
  curriculum: CurriculumMap,
  lesson: LessonPlayer,
  billing: BillingPage,
  toolkit: ToolkitHub,
  account: AccountPage,
  livedesk: LiveDesk,
}

function App() {
  const target = params.get('page') || 'desk'
  const Page = PAGES[target] ?? DeskDashboard
  const path = {
    desk: '/portal',
    signals: '/portal/signals',
    autotrade: '/portal/autotrade',
    journal: '/portal/journal',
    academy: '/portal/academy',
    curriculum: '/portal/academy/curriculum',
    lesson: '/portal/academy/lesson/100',
    billing: '/portal/billing',
    toolkit: '/portal/toolkit',
    account: '/portal/account',
    livedesk: '/portal/desk',
  }[target] || '/portal'

  return (
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/portal" element={<PortalLayout />}>
          <Route index element={<Page />} />
          <Route path="signals" element={<Page />} />
          <Route path="autotrade" element={<Page />} />
          <Route path="journal" element={<Page />} />
          <Route path="academy" element={<Page />} />
          <Route path="academy/curriculum" element={<Page />} />
          <Route path="academy/lesson/:id" element={<Page />} />
          <Route path="billing" element={<Page />} />
          <Route path="toolkit" element={<Page />} />
          <Route path="account" element={<Page />} />
          <Route path="desk" element={<Page />} />
        </Route>
      </Routes>
    </MemoryRouter>
  )
}

useAuth.setState({ user: normalizeMe(me), isAuthenticated: true, isLoading: false })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
