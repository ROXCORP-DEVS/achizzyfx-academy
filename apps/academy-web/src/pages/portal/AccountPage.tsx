import { useState } from 'react'
import { useAuth } from '@/lib/auth'
import { api } from '@/lib/api'
import { Shield, Link2, ExternalLink, Loader2, Check, AlertCircle } from 'lucide-react'

export function AccountPage() {
  const { profile, logout } = useAuth()
  const [exnessId, setExnessId] = useState('')
  const [claiming, setClaiming] = useState(false)
  const [claimResult, setClaimResult] = useState<{ ok: boolean; message: string } | null>(null)

  if (!profile) return null

  const { user, exness, access_request, subscription, community, entitlements } = profile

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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Account</h1>
        <p className="text-sm text-[#93A29B] mt-1">Manage your profile, connections, and preferences.</p>
      </div>

      {/* Profile */}
      <div className="rounded-xl border border-[#d4af37]/10 bg-[#0B1C15]/60 p-5">
        <div className="flex items-center gap-4">
          {user.photo_url ? (
            <img src={user.photo_url} alt="" className="h-14 w-14 rounded-full border border-[#d4af37]/30" />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#d4af37]/10 border border-[#d4af37]/30 text-lg font-bold text-[#d4af37]">
              {(user.first_name || user.username || '?').charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <p className="text-base font-semibold text-white">{user.first_name} {user.last_name}</p>
            {user.username && <p className="text-sm text-[#93A29B]">@{user.username}</p>}
            {user.email && <p className="text-xs text-[#93A29B]">{user.email}</p>}
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <InfoBox label="Access Tier" value={profile.access_tier.replace(/_/g, ' ')} />
          <InfoBox label="Telegram ID" value={user.telegram_user_id.toString()} />
          <InfoBox label="Community" value={community.verified ? 'Joined' : 'Not joined'} />
          <InfoBox label="Subscription" value={subscription?.status === 'active' ? 'Active' : 'None'} />
        </div>
      </div>

      {/* Exness IB Link */}
      <div className="rounded-xl border border-[#d4af37]/10 bg-[#0B1C15]/60 p-5">
        <h2 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
          <Link2 className="h-4 w-4 text-[#d4af37]" />
          Exness IB Link
        </h2>

        {exness?.status === 'LINKED' ? (
          <div className="flex items-center gap-3 rounded-lg bg-[#18b76b]/10 border border-[#18b76b]/20 p-3">
            <Check className="h-5 w-5 text-[#18b76b] shrink-0" />
            <div>
              <p className="text-sm font-medium text-white">Account {exness.exness_id} linked</p>
              <p className="text-xs text-[#93A29B]">
                Balance: ${exness.last_balance_usd || '—'} · Linked {new Date(exness.linked_at).toLocaleDateString()}
              </p>
            </div>
          </div>
        ) : access_request?.status === 'pending' ? (
          <div className="flex items-center gap-3 rounded-lg bg-[#d4af37]/10 border border-[#d4af37]/20 p-3">
            <Loader2 className="h-5 w-5 text-[#d4af37] animate-spin shrink-0" />
            <div>
              <p className="text-sm font-medium text-white">Verification in progress</p>
              <p className="text-xs text-[#93A29B]">Account {access_request.exness_id} — you'll be notified via Telegram when approved.</p>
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
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#18b76b] hover:text-[#34d399] transition-colors mb-3"
            >
              Open Exness Account <ExternalLink className="h-3 w-3" />
            </a>
            <form onSubmit={handleClaimExness} className="flex gap-2">
              <input
                type="text"
                value={exnessId}
                onChange={(e) => setExnessId(e.target.value.replace(/\D/g, '').slice(0, 14))}
                placeholder="Exness account number"
                className="flex-1 rounded-lg border border-[#d4af37]/15 bg-white/[0.04] px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:border-[#d4af37]/30 focus:outline-none"
              />
              <button
                type="submit"
                disabled={claiming}
                className="rounded-lg px-4 py-2 text-xs font-bold transition-all disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg, #F0D98C, #D4AF37 52%, #A07D22)', color: '#07130D' }}
              >
                {claiming ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Verify'}
              </button>
            </form>
            {claimResult && (
              <div className={`mt-2 flex items-center gap-2 rounded-lg p-2.5 text-xs ${
                claimResult.ok ? 'bg-[#18b76b]/10 border border-[#18b76b]/20 text-[#34d399]' : 'bg-[#DC2626]/10 border border-[#DC2626]/20 text-[#FF7A8A]'
              }`}>
                {claimResult.ok ? <Check className="h-3.5 w-3.5 shrink-0" /> : <AlertCircle className="h-3.5 w-3.5 shrink-0" />}
                {claimResult.message}
              </div>
            )}
          </>
        )}
      </div>

      {/* Entitlements */}
      <div className="rounded-xl border border-[#d4af37]/10 bg-[#0B1C15]/60 p-5">
        <h2 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
          <Shield className="h-4 w-4 text-[#d4af37]" />
          Entitlements
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <EntitlementRow label="IB Verified" active={entitlements.ib_verified} />
          <EntitlementRow label="Auto-Trade" active={entitlements.auto_trade} />
          <EntitlementRow label="Academy" active={entitlements.academy} />
          <EntitlementRow label="Unlimited" active={entitlements.unlimited} />
        </div>
      </div>

      {/* Community */}
      {community.group_url && (
        <div className="rounded-xl border border-[#d4af37]/10 bg-[#0B1C15]/60 p-5">
          <h2 className="text-sm font-semibold text-white mb-2">Community Group</h2>
          <p className="text-xs text-[#93A29B] mb-3">
            {community.verified ? "You've joined the community group." : "Join our Telegram community for discussions and updates."}
          </p>
          {!community.verified && (
            <a
              href={community.group_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/30 px-4 py-2 text-xs font-medium text-[#d4af37] hover:bg-[#d4af37]/10 transition-colors"
            >
              Join Group <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      )}

      {/* Sign Out */}
      <button
        onClick={() => { logout(); window.location.href = '/' }}
        className="w-full rounded-lg border border-[#DC2626]/30 py-2.5 text-sm font-medium text-[#DC2626] hover:bg-[#DC2626]/10 transition-colors"
      >
        Sign Out
      </button>
    </div>
  )
}

function InfoBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white/[0.03] border border-[#d4af37]/10 px-3 py-2">
      <p className="text-[10px] font-mono text-[#93A29B]">{label}</p>
      <p className="text-xs font-medium text-white capitalize">{value}</p>
    </div>
  )
}

function EntitlementRow({ label, active }: { label: string; active: boolean }) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-white/[0.03] border border-[#d4af37]/10 px-3 py-2">
      <div className={`h-2 w-2 rounded-full ${active ? 'bg-[#18b76b] shadow-[0_0_6px_rgba(24,183,107,0.6)]' : 'bg-slate-600'}`} />
      <span className={`text-xs ${active ? 'text-white' : 'text-[#93A29B]'}`}>{label}</span>
    </div>
  )
}
