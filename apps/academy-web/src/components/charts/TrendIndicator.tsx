import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface TrendIndicatorProps {
  value: number
  showValue?: boolean
  suffix?: string
  className?: string
}

export function TrendIndicator({ value, showValue = true, suffix = '%', className = '' }: TrendIndicatorProps) {
  const isPositive = value > 0
  const isNegative = value < 0
  const isNeutral = value === 0

  const color = isPositive
    ? 'text-[#18b76b]'
    : isNegative
      ? 'text-[#DC2626]'
      : 'text-[var(--text-tertiary)]'

  const bg = isPositive
    ? 'bg-[#18b76b]/10'
    : isNegative
      ? 'bg-[#DC2626]/10'
      : 'bg-white/[0.03]'

  const Icon = isPositive ? TrendingUp : isNegative ? TrendingDown : Minus

  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${color} ${bg} ${className}`}>
      <Icon className="h-3 w-3" />
      {showValue && (
        <span className="tabular-nums">
          {isPositive ? '+' : ''}{value.toFixed(2)}{suffix}
        </span>
      )}
    </span>
  )
}
