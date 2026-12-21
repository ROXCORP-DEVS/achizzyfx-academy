import { useAuth } from '@/lib/auth'
import { TrendingUp, Bot, CreditCard, Shield, Zap, ArrowRight } from 'lucide-react'
import { NavLink } from 'react-router-dom'

export function DeskDashboard() {
  const { user } = useAuth()

  if (!user) return null

  const hasFullAccess = user.ibVerified || user.tier === 'IB_PRO' || user.tier === 'ELITE_DESK'

  return (
    <div className="space-y-5 md:space-y-6">
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-white">Trading Desk</h1>
        <p className="text-sm text-[#93A29B] mt-1">Your command center for signals, auto-trade, and analytics.</p>
      </div>

      {!hasFullAccess && (
        <div className="relative overflow-hidden rounded-xl border border-[#18b76b]/30 bg-gradient-to-r from-[#18b76b]/10 via-[#18b76b]/5 to-transparent p-4 md:p-5">
          <div className="flex items-start gap-3 md:gap-4">
            <div className="flex h-11 w-11 md:h-12 md:w-12 items-center justify-center rounded-xl bg-[#18b76b]/20 border border-[#18b76b]/30 shrink-0">
              <Zap className="h-5 w-5 md:h-6 md:w-6 text-[#18b76b]" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-base md:text-lg font-bold text-white mb-1">Unlock Full Access</h3>
              <p className="text-sm text-[#93A29B] mb-4">
                Verify your Exness IB account or subscribe to get live AI signals, auto-trade, and more.
              </p>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <NavLink
                  to="/portal/account"
                  className="inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition-all active:scale-95 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(24,183,107,0.3)]"
                  style={{ background: 'linear-gradient(135deg, #34d399, #18b76b 52%, #0d8a4e)', color: '#07130D' }}
                >
                  Link Exness IB <ArrowRight className="h-4 w-4" />
                </NavLink>
                <NavLink
                  to="/portal/billing"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#d4af37]/30 px-4 py-2.5 text-sm font-medium text-[#d4af37] active:scale-95 hover:bg-[#d4af37]/10 transition-all"
                >
                  View Plans <ArrowRight className="h-4 w-4" />
                </NavLink>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <QuickStat icon={TrendingUp} label="Signals" value={user.tier === 'FREE_FOUNDATION' ? 'Limited' : 'Full'} color={user.tier !== 'FREE_FOUNDATION' ? '#18b76b' : '#93A29B'} href="/portal/signals" />
        <QuickStat icon={Bot} label="Auto-Trade" value={(user.tier === 'IB_PRO' || user.tier === 'ELITE_DESK') ? 'Active' : 'Locked'} color={(user.tier === 'IB_PRO' || user.tier === 'ELITE_DESK') ? '#18b76b' : '#93A29B'} href="/portal/autotrade" />
        <QuickStat icon={Shield} label="Exness IB" value={user.ibVerified ? 'Verified' : 'Not linked'} color={user.ibVerified ? '#18b76b' : '#93A29B'} href="/portal/account" />
        <QuickStat icon={CreditCard} label="Tier" value={user.tier.replace(/_/g, ' ')} color={user.tier !== 'FREE_FOUNDATION' ? '#18b76b' : '#93A29B'} href="/portal/billing" />
      </div>

      <div className="rounded-xl border border-[#d4af37]/10 bg-[#0B1C15]/60 backdrop-blur-sm">
        <div className="flex items-center justify-between border-b border-[#d4af37]/10 px-4 md:px-5 py-3.5">
          <h2 className="text-sm font-semibold text-white">Recent Signals</h2>
          <NavLink to="/portal/signals" className="text-xs text-[#d4af37] hover:text-[#f3d97d] transition-colors flex items-center gap-1">
            View all <ArrowRight className="h-3 w-3" />
          </NavLink>
        </div>
        <div className="divide-y divide-[#d4af37]/5">
            <div className="px-4 md:px-5 py-10 md:py-8 text-center">
              <TrendingUp className="h-8 w-8 text-slate-600 mx-auto mb-2" />
              <p className="text-sm text-[#93A29B]">No signals yet. Check back soon.</p>
            </div>
        </div>
      </div>

      {!hasFullAccess && (
        <div className="rounded-xl border border-[#d4af37]/10 bg-[#0B1C15]/60 backdrop-blur-sm p-4 md:p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Unlock Full Access</h2>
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
        </div>
      )}
    </div>
  )
}

function QuickStat({ icon: Icon, label, value, color, href }: {
  icon: any; label: string; value: string; color: string; href: string
}) {
  return (
    <NavLink to={href} className="group rounded-xl border border-[#d4af37]/10 bg-[#0B1C15]/60 backdrop-blur-sm p-3 md:p-4 hover:border-[#d4af37]/20 active:scale-95 transition-all">
      <div className="flex items-center gap-2.5 md:gap-3">
        <div className="flex h-9 w-9 md:h-10 md:w-10 items-center justify-center rounded-lg" style={{ backgroundColor: `${color}15`, border: `1px solid ${color}30` }}>
          <Icon className="h-4 w-4 md:h-5 md:w-5" style={{ color }} />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-[#93A29B] truncate">{label}</p>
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
    <NavLink to={href} className="group rounded-lg border border-[#d4af37]/10 bg-white/[0.02] p-4 hover:border-[#d4af37]/20 hover:bg-white/[0.04] active:scale-95 transition-all">
      <h3 className="text-sm font-semibold text-white mb-1">{title}</h3>
      <p className="text-xs text-[#93A29B] mb-3">{description}</p>
      <span className="inline-flex items-center gap-1 text-xs font-medium transition-colors" style={{ color }}>
        {cta} <ArrowRight className="h-3 w-3" />
      </span>
    </NavLink>
  )
}
