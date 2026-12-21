import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth'
import { api } from '@/lib/api'
import { TrendingUp, Bot, CreditCard, Shield, Zap, ArrowRight, ArrowUpRight, ArrowDownRight, Clock, Loader2 } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { GlassCard } from '@/components/shared/GlassCard'
import { ConfidenceMeter } from '@/components/charts'

type Signal = {
  id: number
  generated_at: string
  symbol: string
  direction: string
  verdict: string
  score: number
  confidence: number
  price: string | null
}

export function DeskDashboard() {
  const { user } = useAuth()
  const [signals, setSignals] = useState<Signal[]>([])
  const [loadingSignals, setLoadingSignals] = useState(true)

  if (!user) return null

  const tier = (user as any).access_tier || 'unverified'
  const entitlements = (user as any).entitlements || {}
  const hasFullAccess = entitlements.ib_verified || tier === 'full' || tier === 'ib_verified'

  useEffect(() => {
    api.get<{ signals: Signal[] }>('/signals', { limit: '5' })
      .then((data) => setSignals(data.signals || []))
      .catch(() => {})
      .finally(() => setLoadingSignals(false))
  }, [])

  return (
    <div className="space-y-6 md:space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">Trading Desk</h1>
        <p className="text-base text-[var(--text-secondary)] mt-1.5 leading-relaxed">Your command center for signals, auto-trade, and analytics.</p>
      </div>

      {!hasFullAccess && (
        <div className="relative overflow-hidden rounded-xl border border-[#18b76b]/30 bg-gradient-to-r from-[#18b76b]/10 via-[#18b76b]/5 to-transparent p-5 md:p-6">
          <div className="flex items-start gap-3 md:gap-4">
            <div className="flex h-11 w-11 md:h-12 md:w-12 items-center justify-center rounded-xl bg-[#18b76b]/20 border border-[#18b76b]/30 shrink-0">
              <Zap className="h-5 w-5 md:h-6 md:w-6 text-[#18b76b]" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-base md:text-lg font-bold text-white mb-1">Unlock Full Access</h3>
              <p className="text-sm text-[var(--text-secondary)] mb-4">
                Verify your Exness IB account or subscribe to get live AI signals, auto-trade, and more.
              </p>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <NavLink
                  to="/portal/account"
                  className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition-all active:scale-[0.97] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(24,183,107,0.3)]"
                  style={{ background: 'linear-gradient(135deg, #34d399, #18b76b 52%, #0d8a4e)', color: '#07130D' }}
                >
                  Link Exness IB <ArrowRight className="h-4 w-4" />
                </NavLink>
                <NavLink
                  to="/portal/billing"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] px-5 py-3 text-sm font-medium text-[#d4af37] active:scale-[0.97] hover:bg-[#d4af37]/10 transition-all"
                >
                  View Plans <ArrowRight className="h-4 w-4" />
                </NavLink>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4" role="region" aria-label="Account status" aria-live="polite">
        <QuickStat icon={TrendingUp} label="Signals" value={tier === 'unverified' ? 'Limited' : 'Full'} color={tier !== 'unverified' ? '#18b76b' : '#93A29B'} href="/portal/signals" />
        <QuickStat icon={Bot} label="Auto-Trade" value={entitlements.auto_trade ? 'Active' : 'Locked'} color={entitlements.auto_trade ? '#18b76b' : '#93A29B'} href="/portal/autotrade" />
        <QuickStat icon={Shield} label="Exness IB" value={entitlements.ib_verified ? 'Verified' : 'Not linked'} color={entitlements.ib_verified ? '#18b76b' : '#93A29B'} href="/portal/account" />
        <QuickStat icon={CreditCard} label="Tier" value={tier.replace(/_/g, ' ')} color={tier !== 'unverified' ? '#18b76b' : '#93A29B'} href="/portal/billing" />
      </div>

      <GlassCard className="overflow-hidden" padding="none">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 md:px-6 py-4">
          <h2 className="text-base font-bold text-white tracking-tight">Recent Signals</h2>
          <NavLink to="/portal/signals" className="text-xs font-medium text-[#d4af37] hover:text-[#f3d97d] transition-colors flex items-center gap-1">
            View all <ArrowRight className="h-3 w-3" />
          </NavLink>
        </div>
        <div className="divide-y divide-[var(--border-subtle)]">
          {loadingSignals ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="h-5 w-5 animate-spin text-[#d4af37]" />
            </div>
          ) : signals.length === 0 ? (
            <div className="px-5 md:px-6 py-10 md:py-12 text-center">
              <TrendingUp className="h-8 w-8 text-slate-600 mx-auto mb-2" />
              <p className="text-sm text-[var(--text-tertiary)]">No signals yet. Check back soon.</p>
            </div>
          ) : (
            signals.map((signal) => (
              <div key={signal.id} className="flex items-center gap-3 px-4 md:px-5 py-3 hover:bg-white/[0.02] transition-colors">
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg shrink-0 ${
                  signal.verdict === 'BUY' || signal.direction === 'BUY'
                    ? 'bg-[#18b76b]/20 text-[#18b76b]'
                    : 'bg-[#DC2626]/20 text-[#DC2626]'
                }`}>
                  {signal.verdict === 'BUY' || signal.direction === 'BUY'
                    ? <ArrowUpRight className="h-4 w-4" />
                    : <ArrowDownRight className="h-4 w-4" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-white">{signal.symbol}</p>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      signal.verdict === 'BUY' || signal.direction === 'BUY'
                        ? 'bg-[#18b76b]/20 text-[#18b76b]'
                        : 'bg-[#DC2626]/20 text-[#DC2626]'
                    }`}>
                      {signal.verdict || signal.direction}
                    </span>
                  </div>
                  <p className="text-[10px] text-[var(--text-tertiary)] flex items-center gap-1 mt-0.5">
                    <Clock className="h-3 w-3" />
                    {formatTimeAgo(signal.generated_at)}
                  </p>
                </div>
                <ConfidenceMeter value={signal.confidence} size={36} strokeWidth={3} />
              </div>
            ))
          )}
        </div>
      </GlassCard>

      {!hasFullAccess && (
        <GlassCard>
          <h2 className="text-base font-bold text-white tracking-tight mb-5">Unlock Full Access</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
            <UpgradeCard
              title="Free via Exness IB"
              description="Open a funded Exness account under our partner link. Get unlimited free signals."
              cta="Link Exness Account"
              href="/portal/account"
              color="#18b76b"
            />
            <UpgradeCard
              title="Auto-Trade MT5 Pro"
              description="$50/month. Automated execution on your MetaTrader 5. Personal EA feed key."
              cta="Subscribe Now"
              href="/portal/billing"
              color="#d4af37"
            />
          </div>
        </GlassCard>
      )}
    </div>
  )
}

function QuickStat({ icon: Icon, label, value, color, href }: {
  icon: any; label: string; value: string; color: string; href: string
}) {
  return (
    <NavLink to={href} className="group rounded-xl border border-[var(--border-subtle)] bg-[var(--glass-bg)] backdrop-blur-[var(--glass-blur)] p-3 md:p-4 hover:border-[var(--border-default)] hover:shadow-[var(--glass-shadow-hover)] hover:-translate-y-0.5 active:scale-[0.97] transition-all duration-300">
      <div className="flex items-center gap-2.5 md:gap-3">
        <div className="flex h-9 w-9 md:h-10 md:w-10 items-center justify-center rounded-lg transition-transform group-hover:scale-110" style={{ backgroundColor: `${color}15`, border: `1px solid ${color}30` }}>
          <Icon className="h-4 w-4 md:h-5 md:w-5" style={{ color }} />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-mono text-[var(--text-tertiary)] tracking-wider uppercase truncate">{label}</p>
          <p className="text-sm font-semibold text-white truncate">{value}</p>
        </div>
      </div>
    </NavLink>
  )
}

function UpgradeCard({ title, description, cta, href, color }: {
  title: string; description: string; cta: string; href: string; color: string
}) {
  return (
    <NavLink to={href} className="group rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-3)] p-4 hover:border-[var(--border-default)] hover:bg-white/[0.04] active:scale-[0.97] transition-all duration-300">
      <h3 className="text-sm font-bold text-white mb-1 tracking-tight">{title}</h3>
      <p className="text-xs text-[var(--text-secondary)] mb-3 leading-relaxed">{description}</p>
      <span className="inline-flex items-center gap-1 text-xs font-medium transition-colors" style={{ color }}>
        {cta} <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
      </span>
    </NavLink>
  )
}

function formatTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}
