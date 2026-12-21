import { useState, useEffect, useTransition, useDeferredValue } from 'react'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { TrendingUp, Clock, Loader2, ArrowUpRight, ArrowDownRight, ChevronDown } from 'lucide-react'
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
  entry: string | null
  sl: string | null
  tp1: string | null
  tp2: string | null
  tp3: string | null
  status: string
  reasons: string[]
}

type SignalPage = {
  signals: Signal[]
  next_cursor: string | null
  total: number
}

export function SignalsPage() {
  const { user } = useAuth()
  const [signals, setSignals] = useState<Signal[]>([])
  const [cursor, setCursor] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [direction, setDirection] = useState<string>('')
  const [expandedId, setExpandedId] = useState<number | null>(null)
  const [isPending, startTransition] = useTransition()

  const deferredSignals = useDeferredValue(signals)

  const hasAccess = (user as any)?.entitlements?.ib_verified || (user as any)?.entitlements?.auto_trade

  useEffect(() => {
    loadSignals()
  }, [direction])

  function handleDirectionChange(newDir: string) {
    setDirection(newDir)
    startTransition(() => {
      loadSignals()
    })
  }

  async function loadSignals(after?: string) {
    setLoading(true)
    try {
      const params: Record<string, string> = { limit: '20' }
      if (direction) params.direction = direction
      if (after) params.cursor = after
      const data = await api.get<SignalPage>('/signals', params)
      if (after) {
        setSignals(prev => [...prev, ...data.signals])
      } else {
        setSignals(data.signals)
      }
      setCursor(data.next_cursor)
    } catch (err) {
      console.error('Failed to load signals:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 md:space-y-8">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">Signal Center</h1>
          <p className="text-base text-[var(--text-secondary)] mt-1.5 leading-relaxed hidden sm:block">Live AI-generated trading signals from the Aegis Filter System.</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={direction}
            onChange={(e) => handleDirectionChange(e.target.value)}
            className="rounded-lg border border-[var(--border-default)] bg-[var(--surface-1)] px-3 py-2 text-xs text-white focus:border-[var(--border-strong)] focus:outline-none min-h-[40px]"
          >
            <option value="">All</option>
            <option value="BUY">Buy</option>
            <option value="SELL">Sell</option>
          </select>
        </div>
      </div>

      {!hasAccess && (
        <div className="relative overflow-hidden rounded-xl border border-[#d4af37]/20 bg-gradient-to-r from-[#d4af37]/8 via-[#d4af37]/4 to-transparent p-4">
          <p className="text-sm text-[var(--text-secondary)]">
            Full signal data requires an active subscription or Exness IB link.
            <a href="/portal/billing" className="text-[#d4af37] hover:text-[#f3d97d] ml-1 font-medium">Upgrade &rarr;</a>
          </p>
        </div>
      )}

      <GlassCard className="overflow-hidden" padding="none">
        <div className="divide-y divide-[var(--border-subtle)]">
          {(loading || isPending) && signals.length === 0 ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-[#d4af37]" />
            </div>
          ) : deferredSignals.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <TrendingUp className="h-10 w-10 text-slate-600 mx-auto mb-3" />
              <p className="text-sm text-[var(--text-tertiary)]">No signals available right now.</p>
              <p className="text-xs text-slate-600 mt-1">New signals are generated throughout the trading session.</p>
            </div>
          ) : (
            <>
              {deferredSignals.map((signal, index) => (
                <div key={signal.id} className="group stagger-item" style={{ animationDelay: `${index * 50}ms` }}>
                  <button
                    onClick={() => setExpandedId(expandedId === signal.id ? null : signal.id)}
                    className="w-full flex items-center gap-3 md:gap-4 px-4 md:px-5 py-3.5 md:py-4 text-left hover:bg-white/[0.02] active:bg-white/[0.04] transition-colors min-h-[64px]"
                    aria-expanded={expandedId === signal.id}
                    aria-controls={`signal-detail-${signal.id}`}
                  >
                    <div className={`flex h-10 w-10 items-center justify-center rounded-lg shrink-0 ${
                      signal.verdict === 'BUY' || signal.direction === 'BUY'
                        ? 'bg-[#18b76b]/20 text-[#18b76b]'
                        : 'bg-[#DC2626]/20 text-[#DC2626]'
                    }`}>
                      {signal.verdict === 'BUY' || signal.direction === 'BUY'
                        ? <ArrowUpRight className="h-5 w-5" />
                        : <ArrowDownRight className="h-5 w-5" />
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-white truncate">{signal.symbol}</p>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                          signal.verdict === 'BUY' || signal.direction === 'BUY'
                            ? 'bg-[#18b76b]/20 text-[#18b76b]'
                            : 'bg-[#DC2626]/20 text-[#DC2626]'
                        }`}>
                          {signal.verdict || signal.direction}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
                        {signal.confidence}% conf · {signal.score} score
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <ConfidenceMeter value={signal.confidence} size={40} strokeWidth={3} />
                      <div className="text-right">
                        <p className="text-sm font-mono text-white">{signal.price || signal.entry || '—'}</p>
                        <p className="text-[10px] text-[var(--text-tertiary)] flex items-center gap-1 justify-end">
                          <Clock className="h-3 w-3" />
                          {formatTimeAgo(signal.generated_at)}
                        </p>
                      </div>
                    </div>
                    <ChevronDown className={`h-4 w-4 text-slate-500 transition-transform shrink-0 ${expandedId === signal.id ? 'rotate-180' : ''}`} />
                  </button>

                  {expandedId === signal.id && (
                    <div id={`signal-detail-${signal.id}`} className="px-4 md:px-5 pb-4 pt-1" role="region" aria-label={`Signal details for ${signal.symbol}`}>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 md:gap-3 mb-3">
                        <PriceBox label="Entry" value={signal.entry || signal.price} />
                        <PriceBox label="Stop Loss" value={signal.sl} color="#DC2626" />
                        <PriceBox label="TP 1" value={signal.tp1} color="#18b76b" />
                        <PriceBox label="TP 2" value={signal.tp2} color="#18b76b" />
                      </div>
                      <div className="flex items-center gap-3 mb-3">
                        <span className="text-[10px] font-mono text-[var(--text-tertiary)] uppercase tracking-wider w-12">Score</span>
                        <div className="flex-1 h-2 rounded-full bg-[var(--surface-3)] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${Math.min(100, (signal.score / 10) * 100)}%`,
                              background: signal.score >= 7
                                ? 'linear-gradient(90deg, #18b76b, #34d399)'
                                : signal.score >= 4
                                  ? 'linear-gradient(90deg, #d4af37, #f3d97d)'
                                  : 'linear-gradient(90deg, #DC2626, #FF7A8A)',
                            }}
                          />
                        </div>
                        <span className="text-xs font-mono text-white w-8 text-right">{signal.score}</span>
                      </div>
                      {signal.reasons && signal.reasons.length > 0 && (
                        <div className="rounded-lg bg-[var(--surface-3)] border border-[var(--border-subtle)] p-3">
                          <p className="text-[10px] font-mono text-[var(--text-tertiary)] tracking-wider uppercase mb-1.5">AI Analysis</p>
                          <ul className="space-y-1.5">
                            {signal.reasons.map((reason, i) => (
                              <li key={i} className="text-xs text-[var(--text-secondary)] flex items-start gap-2">
                                <span className="text-[#d4af37] mt-0.5 shrink-0">&#x2022;</span>
                                <span>{reason}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}

              {cursor && (
                <div className="px-4 md:px-5 py-3 border-t border-[var(--border-subtle)]">
                  <button
                    onClick={() => loadSignals(cursor)}
                    disabled={loading}
                    className="w-full rounded-lg border border-[var(--border-default)] py-2.5 text-xs font-medium text-[#d4af37] hover:bg-[#d4af37]/5 active:bg-[#d4af37]/10 transition-colors disabled:opacity-50 min-h-[44px]"
                  >
                    {loading ? <Loader2 className="h-3 w-3 animate-spin inline mr-1" /> : null}
                    Load More
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </GlassCard>
    </div>
  )
}

function PriceBox({ label, value, color }: { label: string; value: string | null; color?: string }) {
  return (
    <div className="rounded-lg bg-[var(--surface-3)] border border-[var(--border-subtle)] px-3 py-2.5">
      <p className="text-[10px] font-mono text-[var(--text-tertiary)] tracking-wider uppercase">{label}</p>
      <p className="text-sm font-mono text-white" style={color ? { color } : undefined}>{value || '—'}</p>
    </div>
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
