import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'
import { api } from '@/lib/api'
import { useSignalStream, useConnectionStatus } from '@/hooks/useSignalStream'
import { getSignalStream } from '@/lib/realtime'
import { ConnectionIndicator } from '@/components/shared/ConnectionIndicator'
import { GlassCard } from '@/components/shared/GlassCard'
import { ArrowUpRight, ArrowDownRight, Clock, Loader2, WifiOff } from 'lucide-react'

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

export function SignalFeed({ limit = 10 }: { limit?: number }) {
  const [signals, setSignals] = useState<Signal[]>([])
  const [loading, setLoading] = useState(true)
  const [stale, setStale] = useState(false)
  const connectionStatus = useConnectionStatus()

  const isLive = connectionStatus === 'connected'

  const loadInitial = useCallback(async () => {
    setLoading(true)
    try {
      const data = await api.get<{ signals: Signal[] }>('/signals', { limit: String(limit) })
      setSignals(data.signals)
      setStale(false)
    } catch {
      const cached = getSignalStream()?.getCached<Signal[]>('signals')
      if (cached) {
        setSignals(cached)
        setStale(true)
      }
    } finally {
      setLoading(false)
    }
  }, [limit])

  useEffect(() => {
    loadInitial()
  }, [loadInitial])

  useSignalStream<Signal>('signal', (newSignal) => {
    setSignals(prev => {
      const exists = prev.find(s => s.id === newSignal.id)
      if (exists) {
        return prev.map(s => s.id === newSignal.id ? newSignal : s)
      }
      return [newSignal, ...prev].slice(0, limit)
    })
  })

  useSignalStream<Signal[]>('signals_batch', (batch) => {
    setSignals(batch.slice(0, limit))
  })

  return (
    <GlassCard padding="none">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2.5">
          <h3 className="text-sm font-bold text-white">Live Signals</h3>
          {stale && !isLive && (
            <span className="flex items-center gap-1 text-[10px] text-[#D4AF37] font-mono">
              <WifiOff className="h-3 w-3" /> CACHED
            </span>
          )}
        </div>
        <ConnectionIndicator />
      </div>

      <div className="divide-y divide-[var(--border-subtle)]">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-5 w-5 animate-spin text-[#d4af37]" />
          </div>
        ) : signals.length === 0 ? (
          <div className="px-4 py-12 text-center">
            <p className="text-sm text-[var(--text-tertiary)]">No signals right now</p>
          </div>
        ) : (
          signals.map((signal) => (
            <SignalRow key={signal.id} signal={signal} isNew={isLive} />
          ))
        )}
      </div>
    </GlassCard>
  )
}

function SignalRow({ signal, isNew }: { signal: Signal; isNew: boolean }) {
  const isBuy = signal.verdict === 'BUY' || signal.direction === 'BUY'

  return (
    <div className={cn(
      'flex items-center gap-3 px-4 py-3 transition-colors hover:bg-white/[0.02]',
      isNew && 'animate-slide-reveal',
    )}>
      <div className={cn(
        'flex h-9 w-9 items-center justify-center rounded-lg shrink-0',
        isBuy ? 'bg-[#18b76b]/15 text-[#18b76b]' : 'bg-[#DC2626]/15 text-[#DC2626]',
      )}>
        {isBuy ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-white">{signal.symbol}</span>
          <span className={cn(
            'text-[10px] font-bold px-1.5 py-0.5 rounded',
            isBuy ? 'bg-[#18b76b]/15 text-[#18b76b]' : 'bg-[#DC2626]/15 text-[#DC2626]',
          )}>
            {signal.verdict || signal.direction}
          </span>
        </div>
        <p className="text-[11px] text-[var(--text-tertiary)] mt-0.5">
          {signal.confidence}% conf
        </p>
      </div>

      <div className="text-right shrink-0">
        <p className="text-sm font-mono text-white">{signal.price || signal.entry || '—'}</p>
        <p className="text-[10px] text-[var(--text-tertiary)] flex items-center gap-1 justify-end">
          <Clock className="h-3 w-3" />
          {formatTimeAgo(signal.generated_at)}
        </p>
      </div>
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
  return `${Math.floor(hours / 24)}d ago`
}
