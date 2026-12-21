import { useState } from 'react'
import { useAuth } from '@/lib/auth'
import { api } from '@/lib/api'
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
    <div className="space-y-4 md:space-y-6">
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-white">Account</h1>
        <p className="text-sm text-[#93A29B] mt-1">Manage your profile, connections, and preferences.</p>
      </div>

      {/* Profile */}
      <div className="rounded-xl border border-[#d4af37]/10 bg-[#0B1C15]/60 p-4 md:p-5">
        <div className="flex items-center gap-3 md:gap-4">
          <div className="flex h-12 w-12 md:h-14 md:w-14 items-center justify-center rounded-full bg-[#d4af37]/10 border border-[#d4af37]/30 text-base md:text-lg font-bold text-[#d4af37] shrink-0">
            {(user.fullName || user.email || '?').charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-base font-semibold text-white truncate">{user.fullName}</p>
            {user.email && <p className="text-xs text-[#93A29B] truncate">{user.email}</p>}
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2.5 md:gap-3">
          <InfoBox label="Access Tier" value={user.tier.replace(/_/g, ' ')} />
          <InfoBox label="Telegram" value={user.telegramLinked ? (user.telegramUsername || 'Linked') : 'Not linked'} />
          <InfoBox label="IB Verified" value={user.ibVerified ? 'Yes' : 'No'} />
          <InfoBox label="Email" value={user.emailVerified ? 'Verified' : 'Unverified'} />
        </div>
      </div>

      {/* Exness IB Link */}
      <div className="rounded-xl border border-[#d4af37]/10 bg-[#0B1C15]/60 p-4 md:p-5">
        <h2 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
          <Link2 className="h-4 w-4 text-[#d4af37]" />
          Exness IB Link
        </h2>

        {user.ibVerified ? (
          <div className="flex items-center gap-3 rounded-lg bg-[#18b76b]/10 border border-[#18b76b]/20 p-3">
            <Check className="h-5 w-5 text-[#18b76b] shrink-0" />
            <div>
              <p className="text-sm font-medium text-white">Exness account verified</p>
              <p className="text-xs text-[#93A29B]">Your IB link is active. You have unlimited free signal access.</p>
            </div>
          </div>
        ) : (
          <>
            <p className="text-xs text-[#93A29B] mb-3">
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
                className="flex-1 rounded-lg border border-[#d4af37]/15 bg-white/[0.04] px-3 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-[#d4af37]/30 focus:outline-none min-h-[44px]"
              />
              <button
                type="submit"
                disabled={claiming}
                className="rounded-lg px-4 py-2.5 text-xs font-bold transition-all disabled:opacity-50 active:scale-95 min-h-[44px]"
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
      </div>

      {/* Entitlements */}
      <div className="rounded-xl border border-[#d4af37]/10 bg-[#0B1C15]/60 p-4 md:p-5">
        <h2 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
          <Shield className="h-4 w-4 text-[#d4af37]" />
          Entitlements
        </h2>
        <div className="grid grid-cols-2 gap-2.5 md:gap-3">
          <EntitlementRow label="IB Verified" active={user.ibVerified} />
          <EntitlementRow label="Auto-Trade" active={user.tier === 'IB_PRO' || user.tier === 'ELITE_DESK'} />
          <EntitlementRow label="Academy" active={user.tier === 'ELITE_DESK'} />
          <EntitlementRow label="Unlimited" active={user.tier === 'IB_PRO' || user.tier === 'ELITE_DESK'} />
        </div>
      </div>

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
    <div className="rounded-lg bg-white/[0.03] border border-[#d4af37]/10 px-3 py-2.5">
      <p className="text-[10px] font-mono text-[#93A29B]">{label}</p>
      <p className="text-xs font-medium text-white capitalize truncate">{value}</p>
    </div>
  )
}

function EntitlementRow({ label, active }: { label: string; active: boolean }) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-white/[0.03] border border-[#d4af37]/10 px-3 py-2.5">
      <div className={`h-2 w-2 rounded-full shrink-0 ${active ? 'bg-[#18b76b] shadow-[0_0_6px_rgba(24,183,107,0.6)]' : 'bg-slate-600'}`} />
      <span className={`text-xs truncate ${active ? 'text-white' : 'text-[#93A29B]'}`}>{label}</span>
    </div>
  )
}
