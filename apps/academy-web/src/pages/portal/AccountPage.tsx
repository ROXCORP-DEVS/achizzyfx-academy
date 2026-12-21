import { useState } from 'react'
import { useAuth } from '@/lib/auth'
import { api } from '@/lib/api'
import { GlassCard } from '@/components/shared/GlassCard'
import { Shield, Link2, ExternalLink, Loader2, Check, AlertCircle } from 'lucide-react'

export function AccountPage() {
  const { user, logout } = useAuth()
  const [exnessId, setExnessId] = useState('')
  const [claiming, setClaiming] = useState(false)
  const [claimResult, setClaimResult] = useState<{ ok: boolean; message: string } | null>(null)

  if (!user) return null

  async function handleClaimExness(e: React.FormEvent) {
    e.preventDefault()
    if (!exnessId || !/^\d{6,14}$/.test(exnessId)) {
      setClaimResult({ ok: false, message: 'Enter a valid 6-14 digit Exness account number.' })
      return
    }
    setClaiming(true)
    setClaimResult(null)
    try {
      const res = await api.post<any>('/claim', { account_id: exnessId })
      if (res.linked) {
        setClaimResult({ ok: true, message: `Exness account linked! Balance: $${res.balance_usd}. Free signals activated.` })
        setExnessId('')
      } else if (res.queued) {
        setClaimResult({ ok: true, message: res.message || 'Submitted for verification. You will be notified via Telegram.' })
      } else {
        setClaimResult({ ok: false, message: res.message || 'Verification failed.' })
      }
    } catch (err: any) {
      setClaimResult({ ok: false, message: err.message || 'Failed to verify account.' })
    } finally {
      setClaiming(false)
    }
  }

  return (
    <div className="space-y-6 md:space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">Account</h1>
        <p className="text-base text-[var(--text-secondary)] mt-1.5 leading-relaxed">Manage your profile, connections, and preferences.</p>
      </div>

      {/* Profile */}
      <GlassCard>
        <div className="flex items-center gap-3 md:gap-4">
          <div className="flex h-12 w-12 md:h-14 md:w-14 items-center justify-center rounded-full bg-[#d4af37]/10 border border-[var(--border-strong)] text-base md:text-lg font-bold text-[#d4af37] shrink-0">
            {((user as any).first_name || user.email || '?').charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-base font-bold text-white truncate tracking-tight">{[(user as any).first_name, (user as any).last_name].filter(Boolean).join(' ') || 'Trader'}</p>
            {user.email && <p className="text-xs text-[var(--text-tertiary)] truncate">{user.email}</p>}
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2.5 md:gap-3">
          <InfoBox label="Access Tier" value={((user as any).access_tier || 'unverified').replace(/_/g, ' ')} />
          <InfoBox label="Telegram" value={(user as any).username ? `@${(user as any).username}` : 'Not linked'} />
          <InfoBox label="IB Verified" value={(user as any).entitlements?.ib_verified ? 'Yes' : 'No'} />
          <InfoBox label="Email" value={user.email ? 'Linked' : 'Not set'} />
        </div>
      </GlassCard>

      {/* Exness IB Link */}
      <GlassCard>
        <h2 className="text-base font-bold text-white mb-3 flex items-center gap-2 tracking-tight">
          <Link2 className="h-4 w-4 text-[#d4af37]" />
          Exness IB Link
        </h2>

        {(user as any).entitlements?.ib_verified ? (
          <div className="flex items-center gap-3 rounded-lg bg-[#18b76b]/10 border border-[#18b76b]/20 p-4">
            <Check className="h-5 w-5 text-[#18b76b] shrink-0" />
            <div>
              <p className="text-sm font-semibold text-white">Exness account verified</p>
              <p className="text-xs text-[var(--text-secondary)]">Your IB link is active. You have unlimited free signal access.</p>
            </div>
          </div>
        ) : (
          <>
            <p className="text-sm text-[var(--text-secondary)] mb-3 leading-relaxed">
              Link your Exness account to get unlimited free AI signals. Open an account via our partner link if you don't have one.
            </p>
            <a
              href="https://exnessonelink.com/boarding/sign-up/a/f019xfl73p"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#18b76b] hover:text-[#34d399] active:text-[#18b76b] transition-colors mb-3"
            >
              Open Exness Account <ExternalLink className="h-3 w-3" />
            </a>
            <form onSubmit={handleClaimExness} className="flex gap-2">
              <input
                type="text"
                value={exnessId}
                onChange={(e) => setExnessId(e.target.value.replace(/\D/g, '').slice(0, 14))}
                placeholder="Exness account number"
                className="flex-1 rounded-lg border border-[var(--border-default)] bg-white/[0.04] px-3 py-2.5 text-sm text-white placeholder:text-[var(--text-disabled)] focus:border-[var(--border-strong)] focus:outline-none min-h-[44px] transition-colors"
              />
              <button
                type="submit"
                disabled={claiming}
                className="rounded-lg px-4 py-2.5 text-xs font-bold transition-all disabled:opacity-50 active:scale-[0.97] min-h-[44px]"
                style={{ background: 'linear-gradient(135deg, #F0D98C, #D4AF37 52%, #A07D22)', color: '#07130D' }}
              >
                {claiming ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Verify'}
              </button>
            </form>
            {claimResult && (
              <div className={`mt-3 flex items-center gap-2 rounded-lg p-3 text-xs ${
                claimResult.ok ? 'bg-[#18b76b]/10 border border-[#18b76b]/20 text-[#34d399]' : 'bg-[#DC2626]/10 border border-[#DC2626]/20 text-[#FF7A8A]'
              }`}>
                {claimResult.ok ? <Check className="h-3.5 w-3.5 shrink-0" /> : <AlertCircle className="h-3.5 w-3.5 shrink-0" />}
                <span>{claimResult.message}</span>
              </div>
            )}
          </>
        )}
      </GlassCard>

      {/* Entitlements */}
      <GlassCard>
        <h2 className="text-base font-bold text-white mb-3 flex items-center gap-2 tracking-tight">
          <Shield className="h-4 w-4 text-[#d4af37]" />
          Entitlements
        </h2>
        <div className="grid grid-cols-2 gap-2.5 md:gap-3">
          <EntitlementRow label="IB Verified" active={(user as any).entitlements?.ib_verified} />
          <EntitlementRow label="Auto-Trade" active={(user as any).entitlements?.auto_trade} />
          <EntitlementRow label="Academy" active={(user as any).entitlements?.academy} />
          <EntitlementRow label="Unlimited" active={(user as any).entitlements?.unlimited} />
        </div>
      </GlassCard>

      {/* Sign Out */}
      <button
        onClick={() => { logout(); window.location.href = '/' }}
        className="w-full rounded-lg border border-[#DC2626]/30 py-3 text-sm font-medium text-[#DC2626] hover:bg-[#DC2626]/10 active:bg-[#DC2626]/20 transition-colors min-h-[48px]"
      >
        Sign Out
      </button>
    </div>
  )
}

function InfoBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-[var(--surface-3)] border border-[var(--border-subtle)] px-3 py-2.5">
      <p className="text-[11px] font-mono text-[var(--text-tertiary)] tracking-wider uppercase">{label}</p>
      <p className="text-xs font-medium text-white capitalize truncate">{value}</p>
    </div>
  )
}

function EntitlementRow({ label, active }: { label: string; active: boolean }) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-[var(--surface-3)] border border-[var(--border-subtle)] px-3 py-2.5">
      <div className={`h-2 w-2 rounded-full shrink-0 ${active ? 'bg-[#18b76b] shadow-[0_0_6px_rgba(24,183,107,0.6)]' : 'bg-slate-600'}`} />
      <span className={`text-xs truncate ${active ? 'text-white' : 'text-[var(--text-tertiary)]'}`}>{label}</span>
    </div>
  )
}
