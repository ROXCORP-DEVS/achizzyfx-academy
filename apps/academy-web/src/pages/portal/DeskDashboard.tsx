import { useState, useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  Activity, ArrowRight, ArrowUpRight, ArrowDownRight, Bot, CalendarClock,
  CreditCard, Shield, Sparkles, TrendingUp, Zap,
} from 'lucide-react'
import { useAuth } from '@/lib/auth'
import { api } from '@/lib/api'
import { cn, timeAgo } from '@/lib/utils'
import { buttonVariants } from '@/components/ui/button'
import { PageHeader } from '@/components/ui/page-header'
import { StatCard } from '@/components/ui/stat-card'
import { SectionCard } from '@/components/ui/section-card'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import { Badge } from '@/components/ui/badge'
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
  const navigate = useNavigate()
  const { user, isLoading } = useAuth()
  const [signals, setSignals] = useState<Signal[]>([])
  const [loadingSignals, setLoadingSignals] = useState(true)

  // Hooks must run before any early return: guarding above the effect made the
  // signed-out -> signed-in transition throw a hook-count mismatch.
  useEffect(() => {
    let cancelled = false
    api.get<{ signals: Signal[] }>('/signals', { limit: '5' })
      .then((data) => { if (!cancelled) setSignals(data.signals || []) })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoadingSignals(false) })
    return () => { cancelled = true }
  }, [])

  if (isLoading || !user) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-64" />
        <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[104px]" />)}
        </div>
        <Skeleton className="h-72" />
      </div>
    )
  }

  const tierLabel = (user.access_tier || 'unverified').replace(/_/g, ' ')
  const hasFullAccess = user.ibVerified || user.autoTrade || user.academyActive

  return (
    <div className="space-y-6 md:space-y-8">
      <PageHeader
        kicker={`Trading Desk · ${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}`}
        title="Your desk, your edge"
        description="Live signals, automation status and account entitlements in one view."
        icon={Activity}
        meta={
          <>
            <Badge variant={hasFullAccess ? 'tier' : 'muted'} size="lg">{tierLabel}</Badge>
            <Badge variant={user.academyActive ? 'bull' : 'outline'} size="lg">
              {user.academyActive ? 'Academy active' : 'Academy locked'}
            </Badge>
          </>
        }
        action={
          <NavLink to="/portal/signals" className={cn(buttonVariants({ size: 'md' }), 'gap-2')}>
            Open signals <ArrowRight className="h-4 w-4" />
          </NavLink>
        }
      />

      {!hasFullAccess && (
        <div className="glass-elevated desk-beam rise-in rise-1 relative overflow-hidden p-5 md:p-6">
          <div className="relative z-10 flex items-start gap-3 md:gap-4">
            <div className="desk-chip h-12 w-12 shrink-0">
              <Zap className="h-5 w-5 md:h-6 md:w-6 text-[var(--gold)]" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="desk-kicker mb-1">Entitlements</p>
              <h3 className="mb-1 text-base font-bold tracking-tight text-white md:text-lg">Unlock the full desk</h3>
              <p className="mb-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                Verify your Exness IB account or subscribe to get live AI signals, auto-trade execution and the Academy.
              </p>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <NavLink
                  to="/portal/account"
                  className={cn(buttonVariants({ variant: "emerald", size: "lg" }), "gap-2 text-sm")}
                >
                  Link Exness IB <ArrowRight className="h-4 w-4" />
                </NavLink>
                <NavLink
                  to="/portal/billing"
                  className={cn(buttonVariants({ variant: "outline", size: "lg" }), "gap-2 text-sm font-medium")}
                >
                  View plans <ArrowRight className="h-4 w-4" />
                </NavLink>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4" role="region" aria-label="Account status" aria-live="polite">
        <StatCard className="rise-in rise-2" icon={TrendingUp} label="Signals" tone={user.access_tier === 'unverified' ? 'silver' : 'emerald'} value={user.access_tier === 'unverified' ? 'Limited' : 'Live'} hint={user.trial.status === 'ACTIVE' ? `${user.trial.trials_left} trials left` : 'Feed status'} onClick={() => navigate('/portal/signals')} />
        <StatCard className="rise-in rise-3" icon={Bot} label="Auto-Trade" tone={user.autoTrade ? 'emerald' : 'silver'} value={user.autoTrade ? 'Active' : 'Locked'} hint={user.autoTrade ? 'Execution armed' : 'Requires plan'} onClick={() => navigate('/portal/autotrade')} />
        <StatCard className="rise-in rise-4" icon={Shield} label="Exness IB" tone={user.ibVerified ? 'emerald' : 'gold'} value={user.ibVerified ? 'Verified' : 'Not linked'} hint={user.exness?.exness_id ? `ID ${user.exness.exness_id}` : 'Link for free access'} onClick={() => navigate('/portal/account')} />
        <StatCard className="rise-in rise-5" icon={CreditCard} label="Plan" tone="gold" value={tierLabel} hint={user.subscription ? user.subscription.plan_name : 'No active subscription'} onClick={() => navigate('/portal/billing')} />
      </div>

      <SectionCard
        title="Recent signals"
        description="Latest desk readouts, newest first"
        icon={CalendarClock}
        rise={6}
        flush
        action={
          <NavLink to="/portal/signals" className="inline-flex items-center gap-1 text-xs font-medium text-[var(--gold)] transition-colors hover:text-[var(--gold-soft)]">
            View all <ArrowRight className="h-3 w-3" />
          </NavLink>
        }
      >
        {loadingSignals ? (
          <div className="space-y-px">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3.5 md:px-5">
                <Skeleton className="h-9 w-9 rounded-lg" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-3.5 w-28" />
                  <Skeleton className="h-2.5 w-16" />
                </div>
                <Skeleton className="h-9 w-9 rounded-full" />
              </div>
            ))}
          </div>
        ) : signals.length === 0 ? (
          <EmptyState icon={Sparkles} title="No signals yet" description="The desk publishes new readouts when the market session opens." className="py-10 md:py-14" />
        ) : (
          <ul className="divide-y divide-[var(--border-subtle)]">
            {signals.map((signal) => {
              const isBuy = signal.verdict === 'BUY' || signal.direction === 'BUY'
              return (
                <li key={signal.id} className="group flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-white/[0.025] md:px-5">
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-transform group-hover:scale-105 ${
                    isBuy ? 'border-[#18b76b]/30 bg-[#18b76b]/15 text-[#3FE39C]' : 'border-[#DC2626]/30 bg-[#DC2626]/15 text-[#F87171]'
                  }`}>
                    {isBuy ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-mono text-sm font-semibold text-white">{signal.symbol}</p>
                      <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                        isBuy ? 'bg-[#18b76b]/15 text-[#3FE39C]' : 'bg-[#DC2626]/15 text-[#F87171]'
                      }`}>
                        {signal.verdict || signal.direction}
                      </span>
                      {signal.price && <span className="text-[11px] text-[var(--text-tertiary)]">@ {signal.price}</span>}
                    </div>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[var(--text-tertiary)]">
                      <CalendarClock className="h-3 w-3" />
                      {timeAgo(signal.generated_at)}
                    </p>
                  </div>
                  <ConfidenceMeter value={signal.confidence} size={38} strokeWidth={3} />
                </li>
              )
            })}
          </ul>
        )}
      </SectionCard>

      {!hasFullAccess && (
        <SectionCard title="Ways in" description="Two routes to the full desk" icon={Sparkles} rise={7}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4">
            <UpgradeCard
              title="Free via Exness IB"
              description="Open a funded Exness account under our partner link. Get unlimited free signals."
              cta="Link Exness account"
              href="/portal/account"
              tone="emerald"
            />
            <UpgradeCard
              title="Auto-Trade MT5 Pro"
              description="$50/month. Automated execution on your MetaTrader 5 with a personal EA feed key."
              cta="Subscribe now"
              href="/portal/billing"
              tone="gold"
            />
          </div>
        </SectionCard>
      )}
    </div>
  )
}

function UpgradeCard({ title, description, cta, href, tone }: {
  title: string; description: string; cta: string; href: string; tone: 'emerald' | 'gold'
}) {
  const accent = tone === 'emerald' ? '#3FE39C' : 'var(--gold-soft)'
  return (
    <NavLink
      to={href}
      className="glass-card glass-card-hover group flex flex-col p-4 active:scale-[0.98]"
    >
      <h3 className="mb-1 text-sm font-bold tracking-tight text-white">{title}</h3>
      <p className="mb-3 flex-1 text-xs leading-relaxed text-[var(--text-secondary)]">{description}</p>
      <span className="inline-flex items-center gap-1 text-xs font-semibold" style={{ color: accent }}>
        {cta} <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
      </span>
    </NavLink>
  )
}
