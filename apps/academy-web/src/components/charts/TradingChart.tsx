import { useRef } from 'react'
import { useChart } from '@/hooks/useChart'
import type { CandlestickData, Time } from 'lightweight-charts'
import { GlassCard } from '@/components/shared/GlassCard'

interface TradingChartProps {
  data: CandlestickData<Time>[]
  symbol?: string
  height?: number
  className?: string
}

export function TradingChart({ data, symbol = 'XAUUSD', height = 400, className = '' }: TradingChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  useChart(containerRef, data, { height })

  return (
    <GlassCard padding="none" className={className}>
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-white">{symbol}</span>
          <span className="text-xs text-[var(--text-tertiary)]">1D</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-2 w-2 rounded-full bg-[#18b76b] animate-pulse" />
          <span className="text-xs text-[var(--text-secondary)]">Live</span>
        </div>
      </div>
      <div ref={containerRef} className="w-full" />
    </GlassCard>
  )
}
