import { useState, useEffect } from 'react'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { Bot, Download, RefreshCw, Key, Loader2, ExternalLink, Copy, Check, Shield } from 'lucide-react'

type AutoTradeStatus = {
  active: boolean
  feed_url: string | null
  token: { id: number; token_prefix: string; label: string; created_at: string } | null
}

export function AutoTradePage() {
  const { user } = useAuth()
  const [eaStatus, setEaStatus] = useState<AutoTradeStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [rotating, setRotating] = useState(false)
  const [copied, setCopied] = useState(false)

  const hasAccess = user?.tier === 'IB_PRO' || user?.tier === 'ELITE_DESK'

  useEffect(() => {
    loadStatus()
  }, [])

  async function loadStatus() {
    try {
      const data = await api.get<AutoTradeStatus>('/autotrade')
      setEaStatus(data)
    } catch (err) {
      console.error('Failed to load autotrade:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleRotateToken() {
    if (!confirm('Rotate your EA token? The old token will stop working immediately.')) return
    setRotating(true)
    try {
      await api.post('/autotrade/token/rotate')
      await loadStatus()
    } catch (err) {
      console.error('Token rotation failed:', err)
    } finally {
      setRotating(false)
    }
  }

  async function handleDownloadEA() {
    try {
      const res = await fetch('/api/autotrade/ea-download', { credentials: 'include' })
      if (!res.ok) throw new Error('Download failed')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'AegisFilterEA.mq5'
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('EA download failed:', err)
    }
  }

  async function handleDownloadKey() {
    try {
      const res = await fetch('/api/autotrade/key-file', { credentials: 'include' })
      if (!res.ok) throw new Error('Download failed')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'AegisFeedKey.txt'
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Key download failed:', err)
    }
  }

  function copyFeedUrl() {
    if (eaStatus?.feed_url) {
      navigator.clipboard.writeText(eaStatus.feed_url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-[#d4af37]" />
      </div>
    )
  }

  return (
    <div className="space-y-4 md:space-y-6">
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-white">Auto-Trade MT5 Pro</h1>
        <p className="text-sm text-[#93A29B] mt-1">Automated signal execution on your MetaTrader 5 platform.</p>
      </div>

      {!hasAccess ? (
        <div className="rounded-xl border border-[#d4af37]/20 bg-[#0B1C15]/60 p-6 md:p-8 text-center">
          <Bot className="h-12 w-12 text-[#d4af37]/40 mx-auto mb-4" />
          <h2 className="text-lg font-bold text-white mb-2">Auto-Trade Locked</h2>
          <p className="text-sm text-[#93A29B] mb-5 max-w-md mx-auto">
            Subscribe to Auto-Trade MT5 Pro to get your personalized Expert Advisor with automated signal execution.
          </p>
          <a
            href="/portal/billing"
            className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition-all active:scale-95 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(212,175,55,0.3)]"
            style={{ background: 'linear-gradient(135deg, #F0D98C, #D4AF37 52%, #A07D22)', color: '#07130D' }}
          >
            Subscribe — $50/month <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      ) : (
        <>
          {/* Status Card */}
          <div className="rounded-xl border border-[#18b76b]/30 bg-[#18b76b]/5 p-4 md:p-5">
            <div className="flex items-center gap-3 mb-2.5">
              <div className="h-2.5 w-2.5 rounded-full bg-[#18b76b] shadow-[0_0_8px_rgba(24,183,107,0.6)]" />
              <span className="text-sm font-semibold text-[#18b76b]">EA Feed Active</span>
            </div>
            <p className="text-xs text-[#93A29B]">
              Your Expert Advisor is connected and receiving live signals from the Aegis Filter engine.
            </p>
          </div>

          {/* Feed URL */}
          {eaStatus?.feed_url && (
            <div className="rounded-xl border border-[#d4af37]/10 bg-[#0B1C15]/60 p-4 md:p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Key className="h-4 w-4 text-[#d4af37]" />
                  Feed URL
                </h3>
                <button
                  onClick={copyFeedUrl}
                  className="flex items-center gap-1.5 rounded-lg border border-[#d4af37]/15 px-2.5 py-1.5 text-xs text-[#93A29B] hover:text-white hover:border-[#d4af37]/30 active:bg-white/[0.04] transition-colors min-h-[36px]"
                >
                  {copied ? <Check className="h-3 w-3 text-[#18b76b]" /> : <Copy className="h-3 w-3" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <code className="block rounded-lg bg-black/30 border border-[#d4af37]/10 px-3 py-2.5 text-xs text-[#93A29B] font-mono break-all">
                {eaStatus.feed_url}
              </code>
            </div>
          )}

          {/* Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
            <button
              onClick={handleDownloadEA}
              className="flex items-center gap-3 rounded-xl border border-[#d4af37]/15 bg-[#0B1C15]/60 p-4 hover:border-[#d4af37]/30 hover:bg-white/[0.02] active:scale-95 transition-all text-left min-h-[72px]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#d4af37]/10 border border-[#d4af37]/20 shrink-0">
                <Download className="h-5 w-5 text-[#d4af37]" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">Download EA</p>
                <p className="text-xs text-[#93A29B] truncate">AegisFilterEA.mq5</p>
              </div>
            </button>

            <button
              onClick={handleDownloadKey}
              className="flex items-center gap-3 rounded-xl border border-[#d4af37]/15 bg-[#0B1C15]/60 p-4 hover:border-[#d4af37]/30 hover:bg-white/[0.02] active:scale-95 transition-all text-left min-h-[72px]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#d4af37]/10 border border-[#d4af37]/20 shrink-0">
                <Shield className="h-5 w-5 text-[#d4af37]" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">Download Key File</p>
                <p className="text-xs text-[#93A29B] truncate">AegisFeedKey.txt</p>
              </div>
            </button>
          </div>

          {/* Token Management */}
          <div className="rounded-xl border border-[#d4af37]/10 bg-[#0B1C15]/60 p-4 md:p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-white">EA Token</h3>
                <p className="text-xs text-[#93A29B] mt-0.5 truncate">
                  {eaStatus?.token ? `Prefix: ${eaStatus.token.token_prefix}... · Created ${new Date(eaStatus.token.created_at).toLocaleDateString()}` : 'No token provisioned yet'}
                </p>
              </div>
              <button
                onClick={handleRotateToken}
                disabled={rotating}
                className="flex items-center gap-1.5 rounded-lg border border-[#DC2626]/30 px-3 py-2 text-xs text-[#DC2626] hover:bg-[#DC2626]/10 active:bg-[#DC2626]/20 transition-colors disabled:opacity-50 shrink-0 min-h-[40px]"
              >
                {rotating ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
                <span className="hidden sm:inline">Rotate Token</span>
                <span className="sm:hidden">Rotate</span>
              </button>
            </div>
          </div>

          {/* Setup Instructions */}
          <div className="rounded-xl border border-[#d4af37]/10 bg-[#0B1C15]/60 p-4 md:p-5">
            <h3 className="text-sm font-semibold text-white mb-3">Setup Instructions</h3>
            <ol className="space-y-2.5 text-xs text-[#93A29B]">
              <li className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#d4af37]/20 text-[10px] font-bold text-[#d4af37] shrink-0">1</span>
                <span>Download the EA file (.mq5) and key file (.txt)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#d4af37]/20 text-[10px] font-bold text-[#d4af37] shrink-0">2</span>
                <span>Place both files in your MT5 Experts directory</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#d4af37]/20 text-[10px] font-bold text-[#d4af37] shrink-0">3</span>
                <span>Restart MetaTrader 5 and attach the EA to any chart</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#d4af37]/20 text-[10px] font-bold text-[#d4af37] shrink-0">4</span>
                <span>Enable "Allow Algo Trading" in MT5 settings</span>
              </li>
            </ol>
          </div>
        </>
      )}
    </div>
  )
}
