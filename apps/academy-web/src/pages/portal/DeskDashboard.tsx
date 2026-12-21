import { useAuth } from '@/lib/auth'
import { TrendingUp, Bot, CreditCard, Shield, Zap, ArrowRight, Clock, AlertTriangle } from 'lucide-react'
import { NavLink } from 'react-router-dom'

export function DeskDashboard() {
  const { profile, startTrial } = useAuth()

  if (!profile) return null

  const { trial, entitlements, recent_signals, subscription, exness } = profile
  const hasFullAccess = entitlements.ib_verified || entitlements.auto_trade || entitlements.unlimited

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Trading Desk</h1>
        <p className="text-sm text-[#93A29B] mt-1">Your command center for signals, auto-trade, and analytics.</p>
      </div>

      {trial.status === 'ACTIVE' && (
        <div className="relative overflow-hidden rounded-xl border border-[#d4af37]/30 bg-gradient-to-r from-[#d4af37]/10 via-[#d4af37]/5 to-transparent p-4">
          <div className="absolute inset-0 pointer-events-none opacity-30" style={{ background: 'conic-gradient(from 0deg, transparent 0deg, transparent 280deg, rgba(212, 175, 55, 0.3) 320deg, transparent 360deg)', animation: 'rotateBorderBeam 8s linear infinite' }} />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#d4af37]/20 border border-[#d4af37]/30">
                <Zap className="h-5 w-5 text-[#d4af37]" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#f3d97d]">Free Trial Active</p>
                <p className="text-xs text-[#93A29B]">
                  {trial.signals_received} of {trial.limit} signals received
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-[#d4af37]">{trial.trials_left}</p>
              <p className="text-[10px] text-[#93A29B] font-mono">SIGNALS LEFT</p>
            </div>
          </div>
          <div className="relative mt-3 h-1.5 rounded-full bg-[#d4af37]/10 overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${(trial.signals_received / trial.limit) * 100}%`,
                background: 'linear-gradient(90deg, #d4af37, #f0d98c)',
              }}
            />
          </div>
        </div>
      )}

      {trial.status === 'NONE' && !hasFullAccess && (
        <div className="relative overflow-hidden rounded-xl border border-[#18b76b]/30 bg-gradient-to-r from-[#18b76b]/10 via-[#18b76b]/5 to-transparent p-5">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#18b76b]/20 border border-[#18b76b]/30 shrink-0">
              <Zap className="h-6 w-6 text-[#18b76b]" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-white mb-1">Start Your Free Trial</h3>
              <p className="text-sm text-[#93A29B] mb-4">
                Get {trial.limit} live AI signals delivered to your Telegram — completely free. See the Aegis Filter System in action before committing.
              </p>
              <button
                onClick={() => startTrial()}
                className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(24,183,107,0.3)]"
                style={{ background: 'linear-gradient(135deg, #34d399, #18b76b 52%, #0d8a4e)', color: '#07130D' }}
              >
                Start Free Trial <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {trial.status === 'EXPIRED' && !hasFullAccess && (
        <div className="relative overflow-hidden rounded-xl border border-[#DC2626]/30 bg-gradient-to-r from-[#DC2626]/10 via-[#DC2626]/5 to-transparent p-5">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#DC2626]/20 border border-[#DC2626]/30 shrink-0">
              <AlertTriangle className="h-6 w-6 text-[#DC2626]" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-white mb-1">Trial Complete</h3>
              <p className="text-sm text-[#93A29B] mb-4">
                You've used all {trial.limit} trial signals. Upgrade to keep receiving live AI signals and unlock auto-trade.
              </p>
              <div className="flex flex-wrap gap-3">
                <NavLink
                  to="/portal/billing"
                  className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all hover:-translate-y-0.5"
                  style={{ background: 'linear-gradient(135deg, #F0D98C, #D4AF37 52%, #A07D22)', color: '#07130D' }}
                >
                  View Plans <ArrowRight className="h-4 w-4" />
                </NavLink>
                <a
                  href={profile.bot_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#d4af37]/30 px-5 py-2.5 text-sm font-medium text-[#d4af37] hover:bg-[#d4af37]/10 transition-all"
                >
                  Free via Exness IB
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <QuickStat icon={TrendingUp} label="Recent Signals" value={recent_signals.length.toString()} color="#18b76b" href="/portal/signals" />
        <QuickStat icon={Bot} label="Auto-Trade" value={entitlements.auto_trade ? 'Active' : 'Locked'} color={entitlements.auto_trade ? '#18b76b' : '#93A29B'} href="/portal/autotrade" />
        <QuickStat icon={Shield} label="Exness IB" value={exness?.status === 'LINKED' ? 'Verified' : 'Not linked'} color={exness?.status === 'LINKED' ? '#18b76b' : '#93A29B'} href="/portal/account" />
        <QuickStat icon={CreditCard} label="Subscription" value={subscription?.status === 'active' ? 'Active' : 'None'} color={subscription?.status === 'active' ? '#18b76b' : '#93A29B'} href="/portal/billing" />
      </div>

      <div className="rounded-xl border border-[#d4af37]/10 bg-[#0B1C15]/60 backdrop-blur-sm">
        <div className="flex items-center justify-between border-b border-[#d4af37]/10 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-white">Recent Signals</h2>
          <NavLink to="/portal/signals" className="text-xs text-[#d4af37] hover:text-[#f3d97d] transition-colors flex items-center gap-1">
            View all <ArrowRight className="h-3 w-3" />
          </NavLink>
        </div>
        <div className="divide-y divide-[#d4af37]/5">
          {recent_signals.length === 0 ? (
            <div className="px-5 py-8 text-center">
              <TrendingUp className="h-8 w-8 text-slate-600 mx-auto mb-2" />
              <p className="text-sm text-[#93A29B]">No signals yet. Check back soon.</p>
            </div>
          ) : (
            recent_signals.slice(0, 5).map((signal) => (
              <div key={signal.id} className="flex items-center gap-4 px-5 py-3">
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${signal.verdict === 'BUY' ? 'bg-[#18b76b]/20 text-[#18b76b]' : 'bg-[#DC2626]/20 text-[#DC2626]'}`}>
                  <TrendingUp className={`h-4 w-4 ${signal.verdict === 'SELL' ? 'rotate-180' : ''}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white">{signal.symbol}</p>
                  <p className="text-xs text-[#93A29B]">{signal.verdict} · {signal.confidence}% confidence</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-mono text-white">{signal.price || '—'}</p>
                  <p className="text-[10px] text-[#93A29B]">
                    <Clock className="h-3 w-3 inline mr-0.5" />
                    {new Date(signal.generated_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {!hasFullAccess && (
        <div className="rounded-xl border border-[#d4af37]/10 bg-[#0B1C15]/60 backdrop-blur-sm p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Unlock Full Access</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
        </div>
      )}
    </div>
  )
}

function QuickStat({ icon: Icon, label, value, color, href }: {
  icon: any; label: string; value: string; color: string; href: string
}) {
  return (
    <NavLink to={href} className="group rounded-xl border border-[#d4af37]/10 bg-[#0B1C15]/60 backdrop-blur-sm p-4 hover:border-[#d4af37]/20 transition-all">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ backgroundColor: `${color}15`, border: `1px solid ${color}30` }}>
          <Icon className="h-4 w-4" style={{ color }} />
        </div>
        <div>
          <p className="text-xs text-[#93A29B]">{label}</p>
          <p className="text-sm font-semibold text-white">{value}</p>
        </div>
      </div>
    </NavLink>
  )
}

function UpgradeCard({ title, description, cta, href, color }: {
  title: string; description: string; cta: string; href: string; color: string
}) {
  return (
    <NavLink to={href} className="group rounded-lg border border-[#d4af37]/10 bg-white/[0.02] p-4 hover:border-[#d4af37]/20 hover:bg-white/[0.04] transition-all">
      <h3 className="text-sm font-semibold text-white mb-1">{title}</h3>
      <p className="text-xs text-[#93A29B] mb-3">{description}</p>
      <span className="inline-flex items-center gap-1 text-xs font-medium transition-colors" style={{ color }}>
        {cta} <ArrowRight className="h-3 w-3" />
      </span>
    </NavLink>
  )
}
